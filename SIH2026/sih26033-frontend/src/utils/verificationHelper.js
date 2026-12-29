/**
 * FarmDirect Platform - Verification & Profile Completeness Utilities
 * Standardizes ID validation, masking, and profile completeness checks across roles.
 */

/**
 * Validate Document Number format based on type
 * @param {'aadhaar'|'pan'|'driving_license'} type 
 * @param {string} number 
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateDocumentNumber(type, number) {
  if (!number || !String(number).trim()) {
    return { valid: false, error: 'Document number is required' };
  }

  const cleanVal = String(number).trim();

  switch (type) {
    case 'aadhaar': {
      const digitsOnly = cleanVal.replace(/[\s-]/g, '');
      if (!/^\d{12}$/.test(digitsOnly)) {
        return { valid: false, error: 'Aadhaar card must be exactly 12 numeric digits' };
      }
      return { valid: true };
    }
    case 'pan': {
      const cleanPan = cleanVal.replace(/[\s-]/g, '').toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
        return { valid: false, error: 'PAN card must follow standard 10-char format (e.g. ABCDE1234F)' };
      }
      return { valid: true };
    }
    case 'driving_license': {
      const cleanDL = cleanVal.replace(/[\s-]/g, '').toUpperCase();
      if (cleanDL.length < 8 || cleanDL.length > 20 || !/^[A-Z0-9]+$/.test(cleanDL)) {
        return { valid: false, error: 'Driver\'s License must be 8-20 alphanumeric characters' };
      }
      return { valid: true };
    }
    default:
      return { valid: false, error: 'Please select a valid document type' };
  }
}

/**
 * Format masked document number for secure display
 * @param {'aadhaar'|'pan'|'driving_license'} type 
 * @param {string} number 
 * @returns {string}
 */
export function formatMaskedId(type, number) {
  if (!number) return '';
  const clean = String(number).trim();

  switch (type) {
    case 'aadhaar': {
      const digits = clean.replace(/[\s-]/g, '');
      if (digits.length >= 4) {
        const last4 = digits.slice(-4);
        return `•••• •••• ${last4}`;
      }
      return digits;
    }
    case 'pan': {
      const pan = clean.replace(/[\s-]/g, '').toUpperCase();
      if (pan.length === 10) {
        return `•••••${pan.slice(5)}`;
      }
      return pan;
    }
    case 'driving_license': {
      const dl = clean.replace(/[\s-]/g, '').toUpperCase();
      if (dl.length >= 4) {
        return `••••-••••-${dl.slice(-4)}`;
      }
      return dl;
    }
    default:
      return clean;
  }
}

/**
 * Get human-readable label for document type
 * @param {string} type 
 * @returns {string}
 */
export function getDocumentTypeLabel(type) {
  switch (type) {
    case 'aadhaar':
      return 'Aadhaar Card (UIDAI)';
    case 'pan':
      return 'PAN Card (Income Tax Dept)';
    case 'driving_license':
      return 'Driver\'s License (MoRTH)';
    default:
      return 'Government ID';
  }
}

/**
 * Calculate user profile completeness and verification status
 * @param {Object} user 
 * @param {string} [explicitRole] 
 * @returns {{
 *   isComplete: boolean,
 *   isVerified: boolean,
 *   percentage: number,
 *   missingFields: string[],
 *   missingKeys: string[],
 *   role: string,
 *   roleLabel: string
 * }}
 */
export function getProfileCompleteness(user, explicitRole) {
  if (!user) {
    return {
      isComplete: false,
      isVerified: false,
      percentage: 0,
      missingFields: ['User Authentication'],
      missingKeys: ['auth'],
      role: 'consumer',
      roleLabel: 'Consumer',
    };
  }

  const rawRole = (explicitRole || user.role || 'consumer').toLowerCase();
  const role = (rawRole === 'bulk_buyer' || rawRole === 'bulk' || rawRole === 'bulkbuyer')
    ? 'bulkbuyer'
    : rawRole;

  const roleLabel = role === 'farmer' ? 'Farmer' : role === 'bulkbuyer' ? 'Bulk Buyer' : 'Consumer';

  const missingFields = [];
  const missingKeys = [];
  let totalCriteria = 0;
  let metCriteria = 0;

  // 1. Common Name check
  totalCriteria++;
  if (user.name && user.name.trim().length >= 2) {
    metCriteria++;
  } else {
    missingFields.push('Full Name');
    missingKeys.push('name');
  }

  // 2. Common Email check
  totalCriteria++;
  if (user.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
    metCriteria++;
  } else {
    missingFields.push('Valid Email Address');
    missingKeys.push('email');
  }

  // 3. Common Phone check (10 digits)
  totalCriteria++;
  const cleanPhone = (user.phone || '').replace(/\D/g, '');
  if (cleanPhone.length === 10) {
    metCriteria++;
  } else {
    missingFields.push('10-Digit Mobile Number');
    missingKeys.push('phone');
  }

  // 4. Common Operating Location check
  totalCriteria++;
  if (user.location && user.location.trim().length >= 2) {
    metCriteria++;
  } else {
    missingFields.push('Location / City');
    missingKeys.push('location');
  }

  // 5. Role-Specific Details
  if (role === 'farmer') {
    // Village / Farm location
    totalCriteria++;
    const village = user.village || user.farmLocation;
    if (village && village.trim().length >= 2) {
      metCriteria++;
    } else {
      missingFields.push('Village / Farm Location');
      missingKeys.push('village');
    }

    // Acres managed (> 0)
    totalCriteria++;
    const acresNum = Number(user.acres);
    if (!isNaN(acresNum) && acresNum > 0) {
      metCriteria++;
    } else {
      missingFields.push('Farm Land Managed (Acres > 0)');
      missingKeys.push('acres');
    }
  } else if (role === 'consumer') {
    // Delivery address
    totalCriteria++;
    const addr = user.deliveryAddress || user.buyerAddress;
    if (addr && addr.trim().length >= 5) {
      metCriteria++;
    } else {
      missingFields.push('Complete Delivery Address');
      missingKeys.push('deliveryAddress');
    }
  } else if (role === 'bulkbuyer') {
    // Business Name
    totalCriteria++;
    if (user.businessName && user.businessName.trim().length >= 2) {
      metCriteria++;
    } else {
      missingFields.push('Registered Business Name');
      missingKeys.push('businessName');
    }

    // GST Number
    totalCriteria++;
    if (user.gstNumber && user.gstNumber.trim().length >= 5) {
      metCriteria++;
    } else {
      missingFields.push('GST Number');
      missingKeys.push('gstNumber');
    }
  }

  // 6. Government ID Verification (Aadhaar / PAN / DL via OTP)
  totalCriteria++;
  const isVerified = Boolean(
    user.isVerified === true ||
    user.is_verified === true ||
    user.idVerified === true
  );

  if (isVerified) {
    metCriteria++;
  } else {
    missingFields.push('Government ID Verification with OTP (Aadhaar, PAN, or Driver\'s License)');
    missingKeys.push('idVerification');
  }

  const percentage = Math.round((metCriteria / totalCriteria) * 100);
  const isComplete = missingFields.length === 0;

  return {
    isComplete,
    isVerified,
    percentage,
    missingFields,
    missingKeys,
    role,
    roleLabel,
  };
}
