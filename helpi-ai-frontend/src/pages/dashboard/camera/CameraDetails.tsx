import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import AppButton from "../../../components/AppButton";
import CameraSOS from "./CameraSOS";
import Slider from "react-slick";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import CameraActive from "./CameraActive";
import { backIcon } from "../../../layout/Header";
import { getVideoStreamURL } from "../../../utils/hls";
import StartTask from "./StartTaskModal";
import moment from "moment";
import Network from "../../../Network/Network";
import API from "../../../Network/API";
import { cameraManufacturers } from "../../../utils/constant";

const CameraDetails: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { cameraId } = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const type = searchParams.get("type");
  const cleanerId = searchParams.get("cleanerId");
  const { title, backURL } = useSelector((state: RootState) => state?.page);
  const navigate = useNavigate();
  const { allCameras } = useSelector((state: RootState) => state?.camera);
  const [callStarted, _] = useState(false);
  const [showStartTaskModal, setShowStartTaskModal] = useState(false);
  const [taskType, setTaskType] = useState("start");
  const [sliderCams, setSliderCams] = useState<any>([]);
  const [selectedCamera, setSelectedCamera] = useState<any>(null);

  // Activity log state
  const [activityLog, setActivityLog] = useState<string[]>([]);

  // Fetch combined activity log from backend APIs
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        /* const [tasksResponse, roomsResponse] = await Promise.all([  ///  no automated task updates at this stage    */
        const [roomsResponse] = await Promise.all([
          /* Network.get(API.fetchTaskAssignments, {
            filter: "complete",
            limit: 10,
          }), */
          Network.get(API.fetchRoom, { user_id: cleanerId }),
        ]);

        let combinedLogs: { message: string; timestamp: number }[] = [];

        /* if (tasksResponse?.data?.task_assignments) {
          combinedLogs.push(
            ...tasksResponse.data.task_assignments.map((task: any) => ({
              message: `Task: Entered room ${task.room_no} at ${moment(
                task.start_time
              ).format("hh:mm a")}`,
              timestamp: new Date(task.start_time).getTime(),
            }))
          );
        }  */

        if (roomsResponse?.data?.roomDetails) {
          combinedLogs.push(
            ...roomsResponse.data.roomDetails.map((room: any) => ({
              message: `Recognition: Entered room ${
                room.room_number
              } at ${moment(room.createdAt).format("hh:mm a")}`,
              timestamp: new Date(room.createdAt).getTime(),
            }))
          );
        }

        combinedLogs.sort((a, b) => b.timestamp - a.timestamp);
        setActivityLog(combinedLogs.map((log) => log.message));
      } catch (err) {
        console.error("Error fetching logs:", err);
        setActivityLog(["Unable to load activity logs"]);
      }
    };

    fetchLogs();
  }, [cleanerId]);

  const settingsV = {
    dots: false,
    infinite: false,
    slidesToShow: 3,
    slidesToScroll: 1,
    vertical: true,
    verticalSwiping: true,
  };

  const settingsH = {
    dots: false,
    infinite: false,
    slidesToShow: 2,
    slidesToScroll: 1,
    initialSlide: 0,
    swipeToSlide: true,
    swipe: true,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  useEffect(() => {
    if (cameraId) {
      getVideoStreamURL(cameraId, videoRef);
    }
  }, [cameraId]);

  useEffect(() => {
    if (allCameras && !!allCameras?.length && cameraId) {
      const cam = allCameras?.find((cam) => cam?.channel_name === cameraId);
      setSelectedCamera(cam);

      if (cam?.status === "stop") {
        if (sliderCams && sliderCams?.length) {
          navigate(
            `/camera-management/details/${
              sliderCams[0]?.channel_name
            }?cleanerId=${sliderCams[0]?.user?._id}&type=${
              sliderCams[0]?.sos ? "sos" : "active"
            }`
          );
        } else {
          navigate(`/camera-management`);
        }
        return;
      }

      if (cam?.sos) {
        navigate(
          `/camera-management/details/${cam?.channel_name}?cleanerId=${cam?.user?._id}&type=sos`
        );
      } else {
        if (sliderCams && sliderCams?.length && type === "sos") {
          navigate(
            `/camera-management/details/${sliderCams[0]?.channel_name}?cleanerId=${sliderCams[0]?.user?._id}&type=sos`
          );
        } else {
          navigate(
            `/camera-management/details/${cam?.channel_name}?cleanerId=${cam?.user?._id}&type=active`
          );
        }
      }
    }
  }, [allCameras, cameraId]);

  const openStartModal = (type: string) => {
    setTaskType(type);
    setShowStartTaskModal(true);
  };
  const closeStartModal = () => {
    setTaskType("start");
    setShowStartTaskModal(false);
  };

  useEffect(() => {
    if (allCameras && !!allCameras?.length) {
      if (type === "sos") {
        const cams = allCameras?.filter(
          (cam) => cam?.channel_name !== cameraId && cam?.sos
        );
        setSliderCams(cams);
      } else if (type === "active") {
        const cams = allCameras?.filter(
          (cam) =>
            cam?.channel_name !== cameraId && cam.status === "play" && !cam?.sos
        );
        setSliderCams(cams);
      } else {
        setSliderCams([]);
      }
    }
  }, [allCameras, selectedCamera]);

  const onEndSos = (camera_id: string) => {
    Network.get(API.endSos, {
      cameraId: camera_id,
    });
  };

  return (
    <>
      {(!!backURL && (
        <h1 className="mb-4 d-flex d-md-none align-items-center">
          <AppButton
            custom
            className="button--back"
            onClick={() => navigate(backURL)}
          >
            {backIcon}
          </AppButton>
          {title !== "Registered Cameras" && title}
        </h1>
      )) ||
        null}
      <div className="row h-lg-100">
        <div className="col-lg-8 d-flex flex-column">
          <h3 className="flex-shrink-0">
            {selectedCamera?.user?.name || selectedCamera?.user?.email}
          </h3>
          <div className="camera-details bg-background--light rounded--24 p-3 flex-grow-1 d-flex flex-column">
            {/* --- VIDEO SECTION --- */}
            <div className="screen flex-grow-1 d-flex flex-column align-items-start p-4">
              <video
                ref={videoRef}
                style={{
                  rotate: !selectedCamera?.device_type
                    ? selectedCamera?.device_manufacturer?.toLowerCase() ===
                      "motorola"
                      ? selectedCamera?.cameraModel === "V500" ||
                        selectedCamera?.cameraModel === "VB400"
                        ? "0deg"
                        : "90deg"
                      : cameraManufacturers.includes(
                          selectedCamera?.device_manufacturer?.toLowerCase()
                        )
                      ? "0deg"
                      : "90deg"
                    : selectedCamera?.device_type === "mobile"
                    ? "90deg"
                    : "0deg",
                }}
                className="w-100 h-100"
              ></video>
              {(selectedCamera && selectedCamera.sos && (
                <span className="alertSOS sml zIndex--1">
                  <span>SOS</span>
                </span>
              )) ||
                null}
              <span className="live position-relative zIndex--1">Live</span>
              <div className="d-flex align-items-center weight-500 color-white mt-auto w-100 position-relative zIndex--1">
                <span>{moment().format("MMMM DD, YYYY")}</span>
                <span className="ms-auto">{moment().format("hh:mm a")}</span>
              </div>
            </div>

            <div className="live-feed-log-box mt-3 w-100 d-lg-flex justify-content-end">
              <div
                style={{
                  width: "520px",
                  height: "160px",
                  overflowY: "auto",
                  backgroundColor: "#f0f0f0",
                  border: "1px solid #ccc",
                  borderRadius: "12px",
                  padding: "10px",
                  fontFamily: "monospace",
                  fontSize: "14px",
                  whiteSpace: "pre-line",
                  color: "#000000",
                }}
              >
                <strong>Current Live Feed Log</strong>
                <hr />
                {activityLog.length > 0 ? (
                  activityLog.map((line, index) => (
                    <div key={index}>{line}</div>
                  ))
                ) : (
                  <div>Loading...</div>
                )}
              </div>
            </div>

            <div className="d-md-flex align-items-center flex-shrink-0">
              <div className="d-flex align-items-center me-md-3">
                <AppButton
                  className="primary rounded py-2 w-100 w-md-auto me-2 me-md-0"
                  onClick={() => openStartModal("start")}
                >
                  Start Task
                </AppButton>
                <AppButton
                  onClick={() => openStartModal("end")}
                  className={`danger rounded py-2 ms-2 ms-md-3 w-100 w-md-auto ${
                    callStarted && "end"
                  }`}
                >
                  Complete Task
                </AppButton>
              </div>
              {selectedCamera?.sos && (
                <AppButton
                  onClick={() => onEndSos(selectedCamera?._id)}
                  className="success rounded ms-auto py-2 w-100 w-md-auto mt-3 mt-md-0"
                >
                  End SOS
                </AppButton>
              )}
            </div>
          </div>
        </div>
      </div>

      {allCameras && cleanerId && showStartTaskModal && (
        <StartTask
          show={showStartTaskModal}
          onClose={() => closeStartModal()}
          time={moment()}
          taskType={taskType}
          cleaner_id={cleanerId as string}
        />
      )}
    </>
  );
};

export default CameraDetails;
