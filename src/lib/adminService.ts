import { createUserWithEmailAndPassword, getAuth, sendPasswordResetEmail, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { buildInviteDocId } from '../context/AuthContext';
import {
  INITIAL_FAQS_DATA,
  INITIAL_GALLERY_DATA,
  INITIAL_SERVICES_DATA,
} from '../data/defaultCmsData';
import { db, getSecondaryAuthApp } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import type {
  AdminInviteDoc,
  AdminRole,
  AdminStatus,
  AdminUserDoc,
  BusinessSettingsData,
  EnquiryDoc,
  EnquiryStatus,
  FaqDoc,
  GalleryItemDoc,
  SeoSettingsData,
  ServiceDoc,
  SupportRequestDoc,
  SupportStatus,
} from '../types/cms';

function makeDocId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// -----------------------------------------------------------------------------
// Enquiries
// -----------------------------------------------------------------------------
export async function fetchAllEnquiries(): Promise<EnquiryDoc[]> {
  try {
    const q = query(
      collection(db, 'enquiries'),
      orderBy('createdAt', 'desc'),
      limit(250),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<EnquiryDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
  }
}

export async function deleteEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Support Requests
// -----------------------------------------------------------------------------
export async function fetchAllSupportRequests(): Promise<SupportRequestDoc[]> {
  try {
    const q = query(
      collection(db, 'supportRequests'),
      orderBy('createdAt', 'desc'),
      limit(250),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SupportRequestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'supportRequests');
  }
}

export async function updateSupportRequest(
  id: string,
  updates: { status: SupportStatus; adminNotes: string },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'supportRequests', id), {
      status: updates.status,
      adminNotes: updates.adminNotes.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `supportRequests/${id}`);
  }
}

export async function deleteSupportRequest(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'supportRequests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `supportRequests/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Services Management
// -----------------------------------------------------------------------------
export async function fetchAllServicesAdmin(): Promise<ServiceDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'services'), limit(200)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceDoc, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function saveServiceItem(
  item: Omit<ServiceDoc, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = item.id || makeDocId('srv');
  try {
    if (item.id) {
      await updateDoc(doc(db, 'services', id), {
        title: item.title.trim().slice(0, 120),
        category: item.category,
        description: item.description.trim().slice(0, 1000),
        imageUrl: item.imageUrl.trim().slice(0, 2000),
        includes: item.includes.slice(0, 20),
        active: item.active,
        displayOrder: item.displayOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'services', id), {
        title: item.title.trim().slice(0, 120),
        category: item.category,
        description: item.description.trim().slice(0, 1000),
        imageUrl: item.imageUrl.trim().slice(0, 2000),
        includes: item.includes.slice(0, 20),
        active: item.active,
        displayOrder: item.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      item.id ? OperationType.UPDATE : OperationType.CREATE,
      `services/${id}`,
    );
  }
}

export async function deleteServiceItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function seedInitialServices(): Promise<void> {
  try {
    const batch = writeBatch(db);
    INITIAL_SERVICES_DATA.forEach((srv) => {
      batch.set(doc(db, 'services', srv.id), {
        title: srv.title,
        category: srv.category,
        description: srv.description,
        imageUrl: srv.imageUrl,
        includes: srv.includes,
        active: srv.active,
        displayOrder: srv.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'services');
  }
}

// -----------------------------------------------------------------------------
// Gallery Management
// -----------------------------------------------------------------------------
export async function fetchAllGalleryAdmin(): Promise<GalleryItemDoc[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'galleryItems'), limit(200)),
    );
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GalleryItemDoc, 'id'>),
      }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'galleryItems');
  }
}

export async function saveGalleryItem(
  item: Omit<GalleryItemDoc, 'id' | 'createdAt' | 'updatedAt'> & {
    id?: string;
  },
): Promise<string> {
  const id = item.id || makeDocId('gal');
  try {
    if (item.id) {
      await updateDoc(doc(db, 'galleryItems', id), {
        title: item.title.trim().slice(0, 120),
        description: item.description.trim().slice(0, 500),
        category: item.category,
        imageUrl: item.imageUrl.trim().slice(0, 2000),
        alt: (item.alt || item.title).trim().slice(0, 240),
        active: item.active,
        displayOrder: item.displayOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'galleryItems', id), {
        title: item.title.trim().slice(0, 120),
        description: item.description.trim().slice(0, 500),
        category: item.category,
        imageUrl: item.imageUrl.trim().slice(0, 2000),
        alt: (item.alt || item.title).trim().slice(0, 240),
        active: item.active,
        displayOrder: item.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      item.id ? OperationType.UPDATE : OperationType.CREATE,
      `galleryItems/${id}`,
    );
  }
}

export async function reorderGalleryItems(
  ordered: GalleryItemDoc[],
): Promise<void> {
  try {
    const batch = writeBatch(db);
    ordered.forEach((item, index) => {
      batch.update(doc(db, 'galleryItems', item.id), {
        displayOrder: index + 1,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'galleryItems');
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'galleryItems', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `galleryItems/${id}`);
  }
}

export async function seedInitialGallery(): Promise<void> {
  try {
    const batch = writeBatch(db);
    INITIAL_GALLERY_DATA.forEach((item) => {
      batch.set(doc(db, 'galleryItems', item.id), {
        title: item.title,
        description: item.description,
        category: item.category,
        imageUrl: item.imageUrl,
        alt: item.alt,
        active: item.active,
        displayOrder: item.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'galleryItems');
  }
}

// -----------------------------------------------------------------------------
// FAQ Management
// -----------------------------------------------------------------------------
export async function fetchAllFaqsAdmin(): Promise<FaqDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'faqs'), limit(250)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqDoc, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
}

export async function saveFaqItem(
  item: Omit<FaqDoc, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = item.id || makeDocId('faq');
  try {
    if (item.id) {
      await updateDoc(doc(db, 'faqs', id), {
        categoryId: item.categoryId,
        categoryHeading: item.categoryHeading.trim().slice(0, 120),
        question: item.question.trim().slice(0, 300),
        answer: item.answer.trim().slice(0, 2000),
        active: item.active,
        displayOrder: item.displayOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'faqs', id), {
        categoryId: item.categoryId,
        categoryHeading: item.categoryHeading.trim().slice(0, 120),
        question: item.question.trim().slice(0, 300),
        answer: item.answer.trim().slice(0, 2000),
        active: item.active,
        displayOrder: item.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      item.id ? OperationType.UPDATE : OperationType.CREATE,
      `faqs/${id}`,
    );
  }
}

export async function deleteFaqItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'faqs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `faqs/${id}`);
  }
}

export async function seedInitialFaqs(): Promise<void> {
  try {
    const batch = writeBatch(db);
    INITIAL_FAQS_DATA.forEach((faq) => {
      batch.set(doc(db, 'faqs', faq.id), {
        categoryId: faq.categoryId,
        categoryHeading: faq.categoryHeading,
        question: faq.question,
        answer: faq.answer,
        active: faq.active,
        displayOrder: faq.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'faqs');
  }
}

// -----------------------------------------------------------------------------
// Business & SEO Settings
// -----------------------------------------------------------------------------
export async function saveBusinessSettings(
  data: BusinessSettingsData,
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'business'), {
      businessName: data.businessName.trim().slice(0, 160),
      phone: data.phone.trim().slice(0, 40),
      whatsappNumber: data.whatsappNumber.replace(/[^\d]/g, '').slice(0, 30),
      whatsappDisplay: data.whatsappDisplay.trim().slice(0, 40),
      whatsappDefaultMessage: data.whatsappDefaultMessage.trim().slice(0, 300),
      address: data.address.trim().slice(0, 300),
      landmark: data.landmark.trim().slice(0, 200),
      email: data.email.trim().slice(0, 180),
      openingHours: data.openingHours.trim().slice(0, 160),
      websiteUrl: data.websiteUrl.trim().slice(0, 300),
      businessDescription: data.businessDescription.trim().slice(0, 1200),
      googleMapsEmbedUrl: data.googleMapsEmbedUrl.trim().slice(0, 1000),
      googleMapsDirectionsUrl: data.googleMapsDirectionsUrl.trim().slice(0, 1000),
      googleMapsSearchUrl: data.googleMapsSearchUrl.trim().slice(0, 1000),
      logoUrl: data.logoUrl.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/business');
  }
}

export async function saveSeoSettings(data: SeoSettingsData): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'seo'), {
      homeTitle: data.homeTitle.trim().slice(0, 180),
      homeDescription: data.homeDescription.trim().slice(0, 400),
      aboutTitle: data.aboutTitle.trim().slice(0, 180),
      aboutDescription: data.aboutDescription.trim().slice(0, 400),
      servicesTitle: data.servicesTitle.trim().slice(0, 180),
      servicesDescription: data.servicesDescription.trim().slice(0, 400),
      faqTitle: data.faqTitle.trim().slice(0, 180),
      faqDescription: data.faqDescription.trim().slice(0, 400),
      contactTitle: data.contactTitle.trim().slice(0, 180),
      contactDescription: data.contactDescription.trim().slice(0, 400),
      supportTitle: data.supportTitle.trim().slice(0, 180),
      supportDescription: data.supportDescription.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/seo');
  }
}

// -----------------------------------------------------------------------------
// Admin Users & Invites (Super-Admin Only)
// -----------------------------------------------------------------------------
export async function fetchAllAdminsAndInvites(): Promise<{
  admins: AdminUserDoc[];
  invites: AdminInviteDoc[];
}> {
  try {
    const [adminsSnap, invitesSnap] = await Promise.all([
      getDocs(query(collection(db, 'admins'), limit(100))),
      getDocs(query(collection(db, 'adminInvites'), limit(100))),
    ]);
    return {
      admins: adminsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminUserDoc, 'id'>),
      })),
      invites: invitesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminInviteDoc, 'id'>),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function createOrInviteAdmin(params: {
  email: string;
  displayName: string;
  role: AdminRole;
  invitedByEmail: string;
  initialPassword?: string;
}): Promise<{ mode: 'created_auth' | 'invited' }> {
  const email = params.email.trim().toLowerCase();
  const displayName = params.displayName.trim().slice(0, 120);

  if (params.initialPassword && params.initialPassword.length >= 8) {
    const secondaryApp = getSecondaryAuthApp();
    const secondaryAuth = getAuth(secondaryApp);
    try {
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        email,
        params.initialPassword,
      );
      const newUid = cred.user.uid;
      try {
        await sendPasswordResetEmail(secondaryAuth, email);
      } catch {
        // Non-blocking if email delivery isn't configured
      }
      await signOut(secondaryAuth);

      await setDoc(doc(db, 'admins', newUid), {
        uid: newUid,
        email,
        displayName: displayName || email.split('@')[0],
        role: params.role,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { mode: 'created_auth' };
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/email-already-in-use') {
        throw new Error(
          'That email already exists in Firebase Authentication. Leave the initial password blank to send an invite instead.',
        );
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password provider is not enabled yet in Firebase Console. Leave initial password blank to create a Google-claimable invite instead.',
        );
      }
      throw error;
    }
  }

  const inviteId = buildInviteDocId(email);
  try {
    await setDoc(doc(db, 'adminInvites', inviteId), {
      email,
      displayName: displayName || email.split('@')[0],
      role: params.role,
      status: 'pending',
      invitedBy: params.invitedByEmail.slice(0, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { mode: 'invited' };
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `adminInvites/${inviteId}`,
    );
  }
}

export async function updateAdminAccess(
  adminId: string,
  updates: { displayName: string; role: AdminRole; status: AdminStatus },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'admins', adminId), {
      displayName: updates.displayName.trim().slice(0, 120),
      role: updates.role,
      status: updates.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admins/${adminId}`);
  }
}

export async function removeAdminAccess(adminId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', adminId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${adminId}`);
  }
}

export async function revokeOrDeleteInvite(inviteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminInvites', inviteId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `adminInvites/${inviteId}`,
    );
  }
}
