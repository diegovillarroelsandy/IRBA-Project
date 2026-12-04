export interface StoreSettings {
  id: number;
  whatsappNumber: string | null;
  whatsappMessage: string | null;
  popupEnabled: boolean;
  popupTitle: string | null;
  popupText: string | null;
  popupImageUrl: string | null;
  popupButtonText: string | null;
  popupButtonUrl: string | null;
  updatedAt: string;
}
