import type { ContactFormData } from 'types/form/contact-form';

export type ContactReqData = ContactFormData & {
  email: string;
};
