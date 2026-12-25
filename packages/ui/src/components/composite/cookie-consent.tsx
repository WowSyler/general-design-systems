/**
 * Çerez onayı arayüzü — bant ve tercih penceresi. İkisi ayrı modüldür (yalnız bandı kullanan sayfa pencerenin
 * Dialog/Drawer kodunu indirmez); bu dosya eski içe aktarma ve `dsUiContentFor(["cookie-consent"])` yolunu korur.
 */
export * from "./cookie-consent-banner";
export * from "./cookie-preferences-dialog";
