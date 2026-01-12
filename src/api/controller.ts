import accounts from "./modules/accounts";
import auth from "./modules/auth";
import templates from "./modules/templates";
import user from "./modules/user";
import meetings from "./modules/meetings";
import minutes from "./modules/minutes";
import payment from "./modules/payments";

const $axios = {
  accounts,
  auth,
  templates,
  user,
  meetings,
  minutes,
  payment,
};

export default $axios;
