import { User } from "../models/User";

export const randomAccountId = async () => {
  let generatedAccountId = Math.floor(1000000 + Math.random() * 9000000);

  let user = await User.findOne({ accountId: generatedAccountId }).lean();

  if (user?._id) {
    randomAccountId();
  }

  return generatedAccountId;
};
