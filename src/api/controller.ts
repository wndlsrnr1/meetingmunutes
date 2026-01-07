import accounts from "./modules/accounts";
import auth from "./modules/auth";
import templates from "./modules/templates";
import user from "./modules/user";
import meetings from "./modules/meetings";
import minutes from "./modules/minutes";

const $axios = {
  accounts,
  auth,
  templates,
  user,
  meetings,
  minutes,
};

export default $axios;
