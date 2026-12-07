import {
  CONTACT_CONFIG,
  getWhatsAppUrl,
  isWhatsAppConfigured,
} from './contact';

export const WHATSAPP_CONFIG = {
  get phoneNumber() {
    return CONTACT_CONFIG.whatsappNumber;
  },
  get defaultMessage() {
    return CONTACT_CONFIG.whatsappDefaultMessage;
  },
};

export { getWhatsAppUrl, isWhatsAppConfigured };
