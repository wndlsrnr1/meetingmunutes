import accounts from "./modules/accounts";
import auth from "./modules/auth";
import templates from "./modules/templates";
import user from "./modules/user";
import meetings from "./modules/meetings";
import minutes from "./modules/minutes";
import payment from "./modules/payments";
import wallet from "./modules/wallet";
import products from "./modules/products";
import orders from "./modules/orders";

const $axios = {
  accounts,
  auth,
  templates,
  user,
  meetings,
  minutes,
  payment,
  wallet,
  products,
  orders,
};

export default $axios;
