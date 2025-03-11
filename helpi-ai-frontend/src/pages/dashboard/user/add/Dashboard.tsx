import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import UserInfo from "./UserInfo";
import PersonalDetails from "./PersonalDetails";
import ProfilePicture from "./ProfilePicture";
import RegistrationCompleted from "./RegistrationCompleted";
import { useSelector, useDispatch } from "react-redux";
import { AppDispatch, RootState } from "../../../../store/store";
import { updateUserRegistrationFormState } from "../../../../store/slices/user/userRegistrationFormSlice";
import AppButton from "../../../../components/AppButton";
import { backIcon } from "../../../../layout/Header";

const AddUserDashboard: React.FC = ({}) => {
  const userFormState = useSelector(
    (state: RootState) => state?.userRegistrationForm
  );
  const [searchParams] = useSearchParams();
  const step = Number(searchParams.get("step"));
  let { userId } = useParams();
  const [formType, setFormType] = useState("add");
  const dispatch: AppDispatch = useDispatch();
  const { title, backURL } = useSelector((state: RootState) => state?.page);
  const navigate = useNavigate();

  const triggerUserStep1FormSubmitRef = useRef<any>();
  const triggerUserStep2FormSubmitRef = useRef<any>();

  useEffect(() => {
    if (userId) {
      setFormType("edit");
      const updateUserRegistrationFormStateValue: any = {
        user_form_type: "edit",
      };
      dispatch(
        updateUserRegistrationFormState(updateUserRegistrationFormStateValue)
      );
    } else {
      dispatch({ type: "RESET_FORM" });
    }
  }, []);

  const checkUserFormValidationOfCurrentForm = async (urlLink: string) => {
    if (step === 1) {
      //@ts-ignore
      const check =
        await triggerUserStep1FormSubmitRef.current?.triggerUserStep1FormValidation();
      if (check) {
        navigate(urlLink);
      }
    } else if (step === 2) {
      //@ts-ignore
      const check =
        await triggerUserStep2FormSubmitRef.current?.triggerUserStep2FormValidation();
      if (check) {
        navigate(urlLink);
      }
    } else if (step === 3) {
      navigate(urlLink);
    } else if (step === 4) {
      navigate(urlLink);
    }
  };

  return (
    <>
      <div className="row h-md-100">
        <div className="col-md-5 col-lg-4 mb-5 mb-md-0">
          <div className="row h-100 justify-content-center">
            <div className="col-xl-8">
              {(!!backURL && (
                <h1 className="mb-5 d-flex d-md-none align-items-center">
                  <AppButton
                    custom
                    className="button--back"
                    onClick={() => navigate(backURL)}
                  >
                    {backIcon}
                  </AppButton>
                  {title}
                </h1>
              )) ||
                null}
              {formType === "add" ? (
                <ul className="steps">
                  <li
                    className={
                      userFormState.is_step_1_complete ? "completed" : "current"
                    }
                  >
                    <span
                      className={(step === 1 && "current_step") || ""}
                      onClick={() =>
                        checkUserFormValidationOfCurrentForm(
                          `/user-management/add?step=1`
                        )
                      }
                    >
                      User Info
                    </span>
                  </li>

                  {userFormState.is_step_1_complete ? (
                    <li
                      className={
                        userFormState.is_step_2_complete
                          ? "completed"
                          : "current"
                      }
                    >
                      <span
                        className={(step === 2 && "current_step") || ""}
                        onClick={() =>
                          checkUserFormValidationOfCurrentForm(
                            `/user-management/add?step=2`
                          )
                        }
                      >
                        Personal Details
                      </span>
                    </li>
                  ) : (
                    <li className="">
                      <span>Personal Details</span>
                    </li>
                  )}

                  {userFormState.is_step_1_complete &&
                  userFormState.is_step_2_complete ? (
                    <li
                      className={
                        userFormState.is_step_3_complete
                          ? "completed"
                          : "current"
                      }
                    >
                      <span
                        className={(step === 3 && "current_step") || ""}
                        onClick={() =>
                          checkUserFormValidationOfCurrentForm(
                            `/user-management/add?step=3`
                          )
                        }
                      >
                        Profile Picture
                      </span>
                    </li>
                  ) : (
                    <li className="">
                      <span>Profile Picture</span>
                    </li>
                  )}

                  {userFormState.is_step_1_complete &&
                  userFormState.is_step_2_complete &&
                  userFormState.is_step_3_complete ? (
                    <li
                      className={
                        userFormState.is_step_1_complete &&
                        userFormState.is_step_2_complete &&
                        userFormState.is_step_3_complete
                          ? "current completed"
                          : ""
                      }
                    >
                      <span
                        className={(step === 4 && "current_step") || ""}
                        onClick={() =>
                          checkUserFormValidationOfCurrentForm(
                            `/user-management/add?step=4`
                          )
                        }
                      >
                        Registration Completed
                      </span>
                    </li>
                  ) : (
                    <li className="">
                      <span>Registration Completed</span>
                    </li>
                  )}
                </ul>
              ) : (
                <ul className="steps">
                  <li className="completed">
                    <span
                      className={(step === 1 && "current_step") || ""}
                      onClick={() =>
                        checkUserFormValidationOfCurrentForm(
                          `/user-management/edit/${userId}?step=1`
                        )
                      }
                    >
                      User Info
                    </span>
                  </li>
                  <li className="completed">
                    <span
                      className={(step === 2 && "current_step") || ""}
                      onClick={() =>
                        checkUserFormValidationOfCurrentForm(
                          `/user-management/edit/${userId}?step=2`
                        )
                      }
                    >
                      Personal Details
                    </span>
                  </li>
                  <li className="completed">
                    <span
                      className={(step === 3 && "current_step") || ""}
                      onClick={() =>
                        checkUserFormValidationOfCurrentForm(
                          `/user-management/edit/${userId}?step=3`
                        )
                      }
                    >
                      Profile Picture
                    </span>
                  </li>
                  {/* <li className="completed">
                    <Link to={"/user-management/add?step=4"}>
                      Registration Completed
                    </Link>
                  </li> */}
                </ul>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-7 col-lg-8 px-md-4 px-lg-5">
          <div className="d-flex align-items-center h-100 w-100">
            <div className="flex-grow-1 w-100">
              {step === 1 ? (
                <UserInfo ref={triggerUserStep1FormSubmitRef} />
              ) : step === 2 ? (
                <PersonalDetails ref={triggerUserStep2FormSubmitRef} />
              ) : step === 3 ? (
                <ProfilePicture />
              ) : step === 4 ? (
                <RegistrationCompleted />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddUserDashboard;
