# -*- coding: utf-8 -*-
"""
Created on Fri Jul 18 11:21:49 2025

Code runs as part of auto launched EC2 instance to carry out room number recognition from the Kinesis Video Stream

@author: PC
"""

import boto3

import os
os.environ["GST_DEBUG"] = "0"
os.environ['OPENCV_LOG_LEVEL'] = 'OFF'
import cv2

import threading
from datetime import datetime, timezone
from collections import defaultdict
from botocore.exceptions import ClientError
import easyocr
from ultralytics import YOLO
from pymongo import MongoClient # type: ignore
import torch

import warnings
warnings.filterwarnings("ignore")

#print('Torch version: ', torch.__version__)
print('GPU available: ', torch.cuda.is_available())
yolo_device = '0' if torch.cuda.is_available() else 'cpu'

# Configuration with real credentials

REGION = "ap-southeast-2"
# ACCESS_KEY = ""  your access key goes here
#   SECRET_KEY =  ""  #  your secret key needs to go here
MODEL_PATH = "best.pt"  # Path to your YOLO model
MONGO_CON = "mongodb+srv://helpiai:kA6yV4StLPbFyJuh@helpiai.tkldcju.mongodb.net/helpiai?retryWrites=true&w=majority&appName=helpiai"

cluster = MongoClient(MONGO_CON)
db = cluster["myMongoDB"]
cameras_collection = db["cameras"]
room_recog_collection = db['room_recognitions']
users_collection = db['users']
#%%


# Global variables
detection_results = []

latest_frame = None
is_detecting = False
detection_thread = None
lock = threading.Lock()
seen_numbers = defaultdict(lambda: {"count": 0, "first_seen": None})

# Initialize OCR reader once
reader = easyocr.Reader(['en'], gpu=False)  # Set gpu=True if using GPU


def read_room_number(image):
    """Read room number from image using EasyOCR"""
    # Convert image to RGB (EasyOCR prefers RGB)
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Run OCR
    results = reader.readtext(rgb_image)

    # Loop through results and extract digits
    for bbox, text, conf in results:
        digits = ''.join(filter(str.isdigit, text))
        if digits and len(digits) >= 2:
            #print(f"EasyOCR Result: '{text}' → Room {digits}")
            return digits

    return None

class YOLODetector:
    def __init__(self, model_path):
        """Initialize YOLO model for detection"""
        #print(f"Loading model from {model_path}...")
        self.model = YOLO(model_path)
        #print("Model loaded successfully")

    def detect(self, frame):
        """Detect doors and numbers in the frame"""
        results = self.model.predict(frame, device=yolo_device, conf=0.6, verbose=False)[0]
        return results

    def process_detections(self, frame, results):
        """Extract doors and numbers from results and process them"""
        doors = []
        numbers = []
        detected_objects = []
        
        # Extract doors and numbers
        for box in results.boxes:
            cls = int(box.cls[0])
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
            conf = float(box.conf[0])
            
            if cls == 0:  # door
                doors.append((x1, y1, x2, y2))
                detected_objects.append({
                    "class": "door",
                    "confidence": conf,
                    "box": [int(x1), int(y1), int(x2), int(y2)]
                })
            elif cls == 1:  # number
                numbers.append((x1, y1, x2, y2))
                detected_objects.append({
                    "class": "number",
                    "confidence": conf,
                    "box": [int(x1), int(y1), int(x2), int(y2)]
                })
        
        # Process each door detection
        for (x1, y1, x2, y2) in doors:
            # Draw green box for doors
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(frame, "Door", (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            
            # Expand detection area for OCR
            pad = 20
            x1o, y1o = max(x1 - pad, 0), max(y1 - pad, 0)
            x2o, y2o = min(x2 + pad, frame.shape[1]), min(y2 + pad, frame.shape[0])
            cropped = frame[y1o:y2o, x1o:x2o]
            
            # Try to read room number
            number = read_room_number(cropped)
            #print("number is:  " + str(number))
            if number and number.isdigit():
                detection_results.append({
                    "room": number,
                    "timestamp": datetime.now().isoformat(),
                    "received_at": datetime.now().isoformat()
                })
                
                # Add to detected objects
                detected_objects.append({
                    "class": f"room {number}",
                    "confidence": 1.0,  # OCR doesn't provide confidence
                    "box": [int(x1), int(y1), int(x2), int(y2)]
                })
       
        return frame, detected_objects, detection_results


class KinesisVideoProcessor:
    def __init__(self, stream_name, region, access_key, secret_key):
        """Initialize connection to Kinesis Video Stream"""
        self.stream_name = stream_name
        self.client = boto3.client(
            'kinesisvideo',
            region_name=region,
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key
        )

    def get_data_endpoint(self):
        """Get data endpoint for GetMedia API"""
        try:
            endpoint_response = self.client.get_data_endpoint(
                StreamName=self.stream_name,
                APIName="GET_MEDIA"
            )
            return endpoint_response["DataEndpoint"]
        except ClientError as e:
            #print(f"Error getting data endpoint: {e}")
            return None

    def get_media_stream(self):
        """Get media stream from Kinesis"""
        endpoint = self.get_data_endpoint()
        if not endpoint:
            return None
        
        try:
            kvs = boto3.client(
                "kinesis-video-media", 
                endpoint_url=endpoint, 
                region_name=REGION,
                aws_access_key_id=ACCESS_KEY,
                aws_secret_access_key=SECRET_KEY
            )
            
            stream = kvs.get_media(
                StreamName=self.stream_name,
                StartSelector={"StartSelectorType": "NOW"}
            )
            
            return stream["Payload"]
        except ClientError as e:
            #print(f"Error getting media stream: {e}")
            return None



def save_detection_results(results):
    
    print("Save detection results to MongoDB")
    insert_time = datetime.now(timezone.utc)
    post = {"room_number" : results[0]["room"],
            "camera_id" : my_cameras_id,
            "user_id" : my_cameras_user_id,
            "object_detected" : True,
            "createdAt": insert_time, 
            "updatedAt": insert_time}
    room_recog_collection.insert_one(post)
    return



def process_stream(detector):
    """Process video stream and run detection"""
    global detection_results, latest_frame, is_detecting, seen_numbers
    processor = KinesisVideoProcessor(KVS_STREAM_NAME, REGION, ACCESS_KEY, SECRET_KEY)
    
    is_detecting = True
    frame_count = 0
    temp_file = "temp_stream.mkv"
   
    # Get media stream
    payload = processor.get_media_stream()
    if not payload:
        #print("Failed to get media stream. Check your credentials and stream name.")
        is_detecting = False
        return
    #print("Successfully connected to Kinesis Video Stream")
    
    while is_detecting:
                
        # Initialize video writer
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Use OpenCV to read frames
        #print("Starting to process frames...")
        
        # We need to use a temporary file to process the stream
        # (This is a simplification - in production you would use av or another library to read the payload directly)

        chunk_count = 0
        
        try: 
            with open(temp_file, 'wb') as f:
                chunk_size = 1024 * 1024  # 1MB chunks
                for chunk in iter(lambda: payload.read(chunk_size), b''):
                    chunk_count += 1
                    f.write(chunk)
                    break
            f.close() 
        except Exception as e:
            #print(f"Error getting media stream: {e}")
            if os.path.exists(temp_file):
                os.remove(temp_file)
            return None
        
                    
        #print("captured a chunk" + str(timestamp))
        
        # Process the saved file
        cap = cv2.VideoCapture(temp_file)
        if not cap.isOpened():
            #print("Failed to open video stream")
            is_detecting = False
            if os.path.exists(temp_file):
                os.remove(temp_file)
            return

     
        ret, frame = cap.read()
        if not ret:
            #print("End of stream or error reading frame")
            break
        
        # Rotate frame for vertical phone orientation if needed
        # Uncomment this if your camera is in portrait mode
        frame = cv2.rotate(frame, cv2.ROTATE_90_CLOCKWISE)

        
            
        #print("frame number : " + str(frame_count) + "    " + str(timestamp))
        # Run detection
        results = []
        results = detector.detect(frame)
        
        # Process detections
        detection_results = []
        processed_frame, detected_objects, detection_results = detector.process_detections(frame, results)
        
        # Save final results
        if len(detection_results) > 0:
            save_detection_results(detection_results)
             
            
                
        # Get next part of the media stream
        payload = processor.get_media_stream()
        if not payload:
            #print("Reached the end of the stream.")
            is_detecting = False
            
        
        # Cleanup
        cap.release()
        
        #print("payload processed")
        

    
    #print("Detecting stopped")
    
    # Remove temp file
    if os.path.exists(temp_file):
        os.remove(temp_file)
    
    return



# ███╗░░░███╗░█████╗░██╗███╗░░██╗      ██████╗░██████╗░░█████╗░░██████╗░██████╗░░█████╗░███╗░░░███╗
# ████╗░████║██╔══██╗██║████╗░██║      ██╔══██╗██╔══██╗██╔══██╗██╔════╝░██╔══██╗██╔══██╗████╗░████║
# ██╔████╔██║███████║██║██╔██╗██║      ██████╔╝██████╔╝██║░░██║██║░░██╗░██████╔╝███████║██╔████╔██║
# ██║╚██╔╝██║██╔══██║██║██║╚████║      ██╔═══╝░██╔══██╗██║░░██║██║░░╚██╗██╔══██╗██╔══██║██║╚██╔╝██║
# ██║░╚═╝░██║██║░░██║██║██║░╚███║      ██║░░░░░██║░░██║╚█████╔╝╚██████╔╝██║░░██║██║░░██║██║░╚═╝░██║
# ╚═╝░░░░░╚═╝╚═╝░░╚═╝╚═╝╚═╝░░╚══╝      ╚═╝░░░░░╚═╝░░╚═╝░╚════╝░░╚═════╝░╚═╝░░╚═╝╚═╝░░╚═╝╚═╝░░░░░╚═╝


if __name__ == '__main__':
    is_detecting = True
    
    my_camera = cameras_collection.find_one({"status":"play", "detecting":False})
    
    if not (my_camera is None):
  
        my_cameras_id = my_camera["_id"]
        my_cameras_unique_id = my_camera["camera_unique_id"]
        KVS_STREAM_NAME = my_camera["channel_name"]
        
        # set "detecting" to True for this camera    
        result = cameras_collection.update_one({"_id":my_cameras_id}, 
                   {"$set":{"detecting" : True, 
                            "updatedAt": datetime.now(timezone.utc).isoformat()}})
        
        #get the logged in users _id
        
        my_cameras_user = users_collection.find_one({"camera":my_cameras_id})
        my_cameras_user_id = my_cameras_user["_id"]
        
        
        # Initialize YOLO detector
        detector = YOLODetector(MODEL_PATH)
        
        process_stream(detector)
        
        #print("Final wrapup..........")
        
        # Stream has stopped, reset "status" and "detecting" flags for the camera
        result = cameras_collection.update_one({"_id":my_cameras_id}, 
                   {"$set":{"status" : "stop", 
                            "detecting" : False, 
                            "updatedAt": datetime.now().isoformat()}})