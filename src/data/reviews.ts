export interface ReviewPlaceholder {
  id: string;
  slotLabel: string;
  customerName: string;
  roleOrLocation: string;
  serviceUsed: string;
  reviewText: string;
}

/**
 * Editable Customer Reviews Store.
 * Kept as clean placeholder entries until genuine customer reviews are provided.
 * Do not add invented customer names, photos, or ratings.
 */
export const CUSTOMER_REVIEWS: ReviewPlaceholder[] = [
  {
    id: 'review-slot-1',
    slotLabel: 'Customer Review Slot 01',
    customerName: '',
    roleOrLocation: 'Verified Client Placeholder',
    serviceUsed: 'CCTV Installation & Repairing',
    reviewText: '',
  },
  {
    id: 'review-slot-2',
    slotLabel: 'Customer Review Slot 02',
    customerName: '',
    roleOrLocation: 'Verified Client Placeholder',
    serviceUsed: 'Laptop Repairing',
    reviewText: '',
  },
  {
    id: 'review-slot-3',
    slotLabel: 'Customer Review Slot 03',
    customerName: '',
    roleOrLocation: 'Verified Client Placeholder',
    serviceUsed: 'Computer & Printing Support',
    reviewText: '',
  },
];
