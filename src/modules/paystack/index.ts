import { ModuleProvider, Modules } from "@medusajs/framework/utils";
import PaystackProviderService from "./services";

export default ModuleProvider(Modules.PAYMENT, {
  services: [PaystackProviderService],
});
