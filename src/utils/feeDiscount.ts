export interface MemberFeeBreakdown {
  originalFee: number;
  finalFee: number;
  discountAmount: number;
  discountPercent: number;
  isFree: boolean;
  hasDiscount: boolean;
}

/**
 * Computes the 10% Club Member discount for paid events.
 */
export function computeMemberFee(
  registrationFee: number | string | null | undefined,
  isClubMember: boolean
): MemberFeeBreakdown {
  const parsed = Number(registrationFee);
  const originalFee = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  const isFree = originalFee === 0;

  if (isFree || !isClubMember) {
    return {
      originalFee,
      finalFee: originalFee,
      discountAmount: 0,
      discountPercent: 0,
      isFree,
      hasDiscount: false,
    };
  }

  const finalFee = Number((originalFee * 0.9).toFixed(2));
  const discountAmount = Number((originalFee - finalFee).toFixed(2));

  return {
    originalFee,
    finalFee,
    discountAmount,
    discountPercent: 10,
    isFree: false,
    hasDiscount: true,
  };
}

export function formatFeeAmount(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

/**
 * Returns true if the given user is the designated admin of the given club.
 * Club admins cannot join their own club as a student member.
 */
export function isUserAdminOfClub(
  user: { email?: string | null; clubId?: string | null } | null | undefined,
  club: { id?: string | null; admin?: string | null } | null | undefined
): boolean {
  if (!user || !club) return false;
  if (club.admin && user.email && club.admin.trim().toLowerCase() === user.email.trim().toLowerCase()) {
    return true;
  }
  if (user.clubId && club.id && user.clubId === club.id) {
    return true;
  }
  return false;
}
