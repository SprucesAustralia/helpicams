import { SES, AWSError } from "aws-sdk";
import { SendEmailRequest, SendEmailResponse } from "@aws-sdk/client-ses";

import {
  forgotPasswordMailTemplate,
  passwordResetSuccessMail,
  sosMail,
  userRegistrationTemplate,
} from "./email_template";

const SESConfig = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
  region: process.env.AWS_REGION,
};

const sendMailByAWS = (
  email: [string],
  body: string,
  subject: string
): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    const params: SendEmailRequest = {
      Source: process.env.EMAIL,
      Destination: {
        ToAddresses: email,
      },
      Message: {
        Body: {
          Html: {
            // HTML Format of the email
            Charset: "UTF-8",
            Data: body,
          },
          Text: {
            Charset: "UTF-8",
            Data: "Email Verification",
          },
        },
        Subject: {
          Charset: "UTF-8",
          Data: subject,
        },
      },
    };

    //console.log(params)
    const ses = new SES(SESConfig);
    //@ts-ignore
    ses.sendEmail(params, (err: AWSError, data: SendEmailResponse) => {
      if (err) {
        console.log(err, err.stack);
        reject(err);
      }
      //console.log(data);
      resolve(data);
    });
  });
};

export const sendForgotPasswordMail = (
  name: string,
  email: string,
  link: string
) => {
  return new Promise(async (resolve, reject) => {
    const body = forgotPasswordMailTemplate(name, email, link);
    const sendData = await sendMailByAWS([email], body, `Reset password`);
    if (sendData) {
      resolve(sendData);
    } else {
      reject("error");
    }
  });
};

export const sendUserRegistrationMail = (
  name: string | null,
  email: string,
  account_id: string,
  password: string
) => {
  return new Promise(async (resolve, reject) => {
    const body = userRegistrationTemplate(name, email, account_id, password);
    const sendMail = await sendMailByAWS([email], body, "User Registration");
    if (sendMail) {
      resolve(sendMail);
    } else {
      reject("error");
    }
  });
};

export const sendPasswordResetSuccessMail = (
  name: string | null,
  email: string
) => {
  return new Promise(async (resolve, reject) => {
    const body = passwordResetSuccessMail(name, email);
    const sendMail = await sendMailByAWS(
      [email],
      body,
      "Password Reset Successful"
    );
    if (sendMail) {
      resolve(sendMail);
    } else {
      reject("error");
    }
  });
};

export const sendSOSMail = (link: string | null, emails: [string]) => {
  console.log(link);
  return new Promise(async (resolve, reject) => {
    const body = sosMail(link);
    const sendMail = await sendMailByAWS(
      emails,
      body,
      "SOS Incident Notification"
    );
    if (sendMail) {
      console.log("sendMail");

      resolve(sendMail);
    } else {
      console.log("error");

      reject("error");
    }
  });
};
