import {
  defineMiddlewares,
  validateAndTransformBody,
} from "@medusajs/framework/http";

export default defineMiddlewares({
  routes: [
    {
      matcher: "/store/check-auth",
      method: "GET",
    },
    {
      matcher: "/store/check-otp",
      method: "GET",
    },
  ],
});
