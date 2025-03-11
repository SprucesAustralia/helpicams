import moment from "moment";

export const forgotPasswordMailTemplate = (
  name: string,
  email: string,
  link: string
): string => {
  // return `${link}`;
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>User Registration :: Helpi</title>
      <style>
        html,
        body {
          padding: 0;
          margin: 0;
        }
        body {
          background: #ffffff;
        }
      </style>
    </head>
    <body>
      <table
        cellpadding="0"
        cellspacing="0"
        style="border: none; background: #fff; width: 100%"
      >
        <tr>
          <td style="width: 20px"></td>
          <td>
            <table
              cellpadding="0"
              cellspacing="0"
              style="
                background: #fff;
                margin: 0 auto;
                width: 100%;
                max-width: 600px;
              "
            >
              <tr>
                <td style="height: 100px; line-height: 100px"></td>
              </tr>
              <tr>
                <td style="text-align: center">
                  <img
                    src="${process.env.IMAGE_HOST}/helpi.svg"
                    style="
                      display: inline-block;
                      vertical-align: top;
                      height: 80px;
                      width: auto;
                    "
                    alt=""
                  />
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td
                  style="
                    text-align: center;
                    font-family: 'Arial', 'Roboto', Helvetica, sans-serif;
                    font-size: 22px;
                    line-height: 32px;
                    font-weight: normal;
                    color: #131217;
                  "
                >
                  Hi <span style="font-weight: bold">${
                    name || email
                  }</span>, <br />Reset your
                  password
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td style="background: #eff6fc">
                  <table cellpadding="0" cellspacing="0" style="width: 100%">
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                    <tr>
                      <td>
                        <table
                          cellpadding="0"
                          cellspacing="0"
                          style="width: 100%"
                        >
                          <tr>
                            <td style="width: 30px"></td>
                            <td>
                              <table
                                cellpadding="0"
                                cellspacing="0"
                                style="width: 100%"
                              >
                                <tr>
                                  <td style="text-align: center">
                                    <img
                                      src="${
                                        process.env.IMAGE_HOST
                                      }/icon__lock.svg"
                                      style="
                                        display: inline-block;
                                        vertical-align: top;
                                        height: 100px;
                                        width: auto;
                                      "
                                      alt=""
                                    />
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Forgot your password? <br />
                                    We received a request to reset the password
                                    for your account.
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    To reset your password,
                                    <a
                                      style="
                                        font-family: 'Arial', 'Roboto', Helvetica,
                                          sans-serif;
                                        font-size: 16px;
                                        line-height: 26px;
                                        font-weight: bold;
                                        color: #2e5a76;
                                        text-decoration: underline;
                                      "
                                      href="${link}"
                                      >click here</a
                                    >
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    If you have any problem, please contact at
                                    <a
                                      style="
                                        font-family: 'Arial', 'Roboto', Helvetica,
                                          sans-serif;
                                        font-size: 16px;
                                        line-height: 26px;
                                        font-weight: normal;
                                        color: #131217;
                                        text-decoration: none;
                                      "
                                      href="mailto:support@helpicams.com"
                                      >support@helpicams.com</a
                                    >
                                  </td>
                                </tr>
                              </table>
                            </td>
                            <td style="width: 30px"></td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
            </table>
          </td>
          <td style="width: 20px"></td>
        </tr>
      </table>
    </body>
  </html>
  `;
};

export const userRegistrationTemplate = (
  name: string | null,
  email: string,
  account_id: string,
  password: string
) => {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>User Registration :: Helpi</title>
      <style>
        html,
        body {
          padding: 0;
          margin: 0;
        }
        body {
          background: #ffffff;
        }
      </style>
    </head>
    <body>
      <table
        cellpadding="0"
        cellspacing="0"
        style="border: none; background: #fff; width: 100%"
      >
        <tr>
          <td style="width: 20px"></td>
          <td>
            <table
              cellpadding="0"
              cellspacing="0"
              style="
                background: #fff;
                margin: 0 auto;
                width: 100%;
                max-width: 600px;
              "
            >
              <tr>
                <td style="height: 100px; line-height: 100px"></td>
              </tr>
              <tr>
                <td style="text-align: center">
                  <img
                    src="${process.env.IMAGE_HOST}/helpi.svg"
                    style="
                      display: inline-block;
                      vertical-align: top;
                      height: 80px;
                      width: auto;
                    "
                    alt=""
                  />
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td
                  style="
                    text-align: center;
                    font-family: 'Arial', 'Roboto', Helvetica, sans-serif;
                    font-size: 22px;
                    line-height: 32px;
                    font-weight: normal;
                    color: #131217;
                  "
                >
                  Hi <span style="font-weight: bold">${
                    name || email
                  }</span>, <br />Your
                  account has been successfully created!
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td style="background: #eff6fc">
                  <table cellpadding="0" cellspacing="0" style="width: 100%">
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                    <tr>
                      <td>
                        <table
                          cellpadding="0"
                          cellspacing="0"
                          style="width: 100%"
                        >
                          <tr>
                            <td style="width: 30px"></td>
                            <td>
                              <table
                                cellpadding="0"
                                cellspacing="0"
                                style="width: 100%"
                              >
                                <tr>
                                  <td style="text-align: center">
                                    <img
                                      src="${
                                        process.env.IMAGE_HOST
                                      }/icon__success--blue.svg"
                                      style="
                                        display: inline-block;
                                        vertical-align: top;
                                        height: 100px;
                                        width: auto;
                                      "
                                      alt=""
                                    />
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Welcome to HELPI! Here's your login
                                    credentials.
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    User Name:
                                    <span style="font-weight: bold"
                                      >${email}</span
                                    >
                                    <br />
                                    Account ID:
                                    <span style="font-weight: bold">${account_id}</span>
                                    <br />
                                    Password:
                                    <span style="font-weight: bold"
                                      >${password}</span
                                    >
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Please don’t share your credential with
                                    anyone. <br />
                                    If you have any problem, please contact at
                                    <a
                                      style="
                                        font-family: 'Arial', 'Roboto', Helvetica,
                                          sans-serif;
                                        font-size: 16px;
                                        line-height: 26px;
                                        font-weight: normal;
                                        color: #131217;
                                        text-decoration: none;
                                      "
                                      href="mailto:support@helpicams.com"
                                      >support@helpicams.com</a
                                    >
                                  </td>
                                </tr>
                              </table>
                            </td>
                            <td style="width: 30px"></td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
            </table>
          </td>
          <td style="width: 20px"></td>
        </tr>
      </table>
    </body>
  </html>
  `;
};

export const passwordResetSuccessMail = (
  name: string | null,
  email: string
) => {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>User Registration :: Helpi</title>
      <style>
        html,
        body {
          padding: 0;
          margin: 0;
        }
        body {
          background: #ffffff;
        }
      </style>
    </head>
    <body>
      <table
        cellpadding="0"
        cellspacing="0"
        style="border: none; background: #fff; width: 100%"
      >
        <tr>
          <td style="width: 20px"></td>
          <td>
            <table
              cellpadding="0"
              cellspacing="0"
              style="
                background: #fff;
                margin: 0 auto;
                width: 100%;
                max-width: 600px;
              "
            >
              <tr>
                <td style="height: 100px; line-height: 100px"></td>
              </tr>
              <tr>
                <td style="text-align: center">
                  <img
                    src="${process.env.IMAGE_HOST}/helpi.svg"
                    style="
                      display: inline-block;
                      vertical-align: top;
                      height: 80px;
                      width: auto;
                    "
                    alt=""
                  />
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td
                  style="
                    text-align: center;
                    font-family: 'Arial', 'Roboto', Helvetica, sans-serif;
                    font-size: 22px;
                    line-height: 32px;
                    font-weight: normal;
                    color: #131217;
                  "
                >
                  Hi <span style="font-weight: bold">${
                    name || email
                  }</span>, <br />Your
                  password has been reset successfully!
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td style="background: #eff6fc">
                  <table cellpadding="0" cellspacing="0" style="width: 100%">
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                    <tr>
                      <td>
                        <table
                          cellpadding="0"
                          cellspacing="0"
                          style="width: 100%"
                        >
                          <tr>
                            <td style="width: 30px"></td>
                            <td>
                              <table
                                cellpadding="0"
                                cellspacing="0"
                                style="width: 100%"
                              >
                                <tr>
                                  <td style="text-align: center">
                                    <img
                                      src="${
                                        process.env.IMAGE_HOST
                                      }/icon__success--green.svg"
                                      style="
                                        display: inline-block;
                                        vertical-align: top;
                                        height: 100px;
                                        width: auto;
                                      "
                                      alt=""
                                    />
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Your password has successfully been reset.
                                    <br />
                                    Do not hesitate to contact us at
                                    <a
                                      style="
                                        font-family: 'Arial', 'Roboto', Helvetica,
                                          sans-serif;
                                        font-size: 16px;
                                        line-height: 26px;
                                        font-weight: normal;
                                        color: #131217;
                                        text-decoration: none;
                                      "
                                      href="mailto:support@helpicams.com"
                                      >support@helpicams.com</a
                                    >
                                    if you have any questions.
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Date:
                                    <span style="font-weight: bold"
                                      >${moment().format(
                                        "DD-MM-YYYY HH:mm A"
                                      )}</span
                                    >
                                  </td>
                                </tr>
                              </table>
                            </td>
                            <td style="width: 30px"></td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
            </table>
          </td>
          <td style="width: 20px"></td>
        </tr>
      </table>
    </body>
  </html>
  `;
};

export const sosMail = (link: string | null) => {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>User Registration :: Helpi</title>
      <style>
        html,
        body {
          padding: 0;
          margin: 0;
        }
        body {
          background: #ffffff;
        }
      </style>
    </head>
    <body>
      <table
        cellpadding="0"
        cellspacing="0"
        style="border: none; background: #fff; width: 100%"
      >
        <tr>
          <td style="width: 20px"></td>
          <td>
            <table
              cellpadding="0"
              cellspacing="0"
              style="
                background: #fff;
                margin: 0 auto;
                width: 100%;
                max-width: 600px;
              "
            >
              <tr>
                <td style="height: 100px; line-height: 100px"></td>
              </tr>
              <tr>
                <td style="text-align: center">
                  <img
                    src="${process.env.IMAGE_HOST}/helpi.svg"
                    style="
                      display: inline-block;
                      vertical-align: top;
                      height: 80px;
                      width: auto;
                    "
                    alt=""
                  />
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td
                  style="
                    text-align: center;
                    font-family: 'Arial', 'Roboto', Helvetica, sans-serif;
                    font-size: 22px;
                    line-height: 32px;
                    font-weight: normal;
                    color: #131217;
                  "
                >
                  Hi <span style="font-weight: bold">Everyone</span>, <br />
                  There is an SOS Alert
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
              <tr>
                <td style="background: #eff6fc">
                  <table cellpadding="0" cellspacing="0" style="width: 100%">
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                    <tr>
                      <td>
                        <table
                          cellpadding="0"
                          cellspacing="0"
                          style="width: 100%"
                        >
                          <tr>
                            <td style="width: 30px"></td>
                            <td>
                              <table
                                cellpadding="0"
                                cellspacing="0"
                                style="width: 100%"
                              >
                                <tr>
                                  <td style="text-align: center">
                                    <img
                                      src="${
                                        process.env.IMAGE_HOST
                                      }/icon__success--green.svg"
                                      style="
                                        display: inline-block;
                                        vertical-align: top;
                                        height: 100px;
                                        width: auto;
                                      "
                                      alt=""
                                    />
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Please click the button below to see what happened with your camera.
                                    <a href="${link}">Click here</a>
                                    <br />
                                    Do not hesitate to contact us at
                                    <a
                                      style="
                                        font-family: 'Arial', 'Roboto', Helvetica,
                                          sans-serif;
                                        font-size: 16px;
                                        line-height: 26px;
                                        font-weight: normal;
                                        color: #131217;
                                        text-decoration: none;
                                      "
                                      href="mailto:support@helpicams.com"
                                      >support@helpicams.com</a
                                    >
                                    if you have any questions.
                                  </td>
                                </tr>
                                <tr>
                                  <td
                                    style="height: 20px; line-height: 20px"
                                  ></td>
                                </tr>
                                <tr>
                                  <td
                                    style="
                                      text-align: center;
                                      font-family: 'Arial', 'Roboto', Helvetica,
                                        sans-serif;
                                      font-size: 16px;
                                      line-height: 26px;
                                      font-weight: normal;
                                      color: #131217;
                                    "
                                  >
                                    Date:
                                    <span style="font-weight: bold"
                                      >${moment().format(
                                        "DD-MM-YYYY HH:mm A"
                                      )}</span
                                    >
                                  </td>
                                </tr>
                              </table>
                            </td>
                            <td style="width: 30px"></td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="height: 40px; line-height: 40px"></td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="height: 40px; line-height: 40px"></td>
              </tr>
            </table>
          </td>
          <td style="width: 20px"></td>
        </tr>
      </table>
    </body>
  </html>
  `;
};
