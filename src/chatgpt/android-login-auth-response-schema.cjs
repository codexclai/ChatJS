'use strict';

const ANDROID_LOGIN_AUTH_FIELDS = Object.freeze([
  'password',
  'confirm_password',
  'code',
  'birthday',
  'username',
  'email',
  'country_code',
  'phone',
  'name',
  'consent',
  'recovery_key',
  'unknown'
]);

const androidLoginAuthFieldSet = new Set(ANDROID_LOGIN_AUTH_FIELDS);

class AndroidLoginAuthResponseSchemaError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AndroidLoginAuthResponseSchemaError';
    this.code = 'CHATGPT_ANDROID_LOGIN_AUTH_INVALID_RESPONSE_SCHEMA';
  }
}

function requireObject(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an object.');
  }
  return { ...value };
}

function requireString(value, label) {
  if (typeof value !== 'string') {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be a string.');
  }
  return value;
}

function requireBoolean(value, label) {
  if (typeof value !== 'boolean') {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be a boolean.');
  }
  return value;
}

function requireField(value, label) {
  if (typeof value !== 'string' || !androidLoginAuthFieldSet.has(value)) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + ' must be a recognized Android LoginAuth field value.'
    );
  }
  return value;
}

function decodeOptionalNullable(object, field, label, decoder) {
  if (object[field] !== undefined && object[field] !== null) {
    object[field] = decoder(object[field], label + '.' + field);
  }
}

function decodeStringList(value, label) {
  if (!Array.isArray(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an array.');
  }
  return value.map((item, index) => requireString(item, label + '[' + index + ']'));
}

function decodeFieldErrors(value, label) {
  const source = requireObject(value, label);
  const result = {};

  for (const key of Object.keys(source)) {
    requireField(key, label + ' key');
    Object.defineProperty(result, key, {
      configurable: true,
      enumerable: true,
      value: decodeStringList(source[key], label + '[' + JSON.stringify(key) + ']'),
      writable: true
    });
  }

  return result;
}

function decodeMetadataEntry(value, label) {
  const result = requireObject(value, label);
  decodeOptionalNullable(result, 'code', label, requireString);
  decodeOptionalNullable(result, 'type', label, requireString);
  decodeOptionalNullable(result, 'field', label, requireField);
  return result;
}

function decodeMetadata(value, label) {
  if (!Array.isArray(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an array.');
  }
  return value.map((entry, index) => decodeMetadataEntry(entry, label + '[' + index + ']'));
}

/**
 * Decode the Android LoginAuth Lql8 error model found under a typed Lyl8
 * response's optional errors member. This intentionally does not decode
 * the polymorphic response's step-specific payload member.
 */
function decodeAndroidLoginAuthErrors(value) {
  if (value === undefined || value === null) return value;

  const result = requireObject(value, 'AndroidLoginAuthErrors');
  decodeOptionalNullable(result, 'isRecoverable', 'AndroidLoginAuthErrors', requireBoolean);
  decodeOptionalNullable(result, 'fieldErrors', 'AndroidLoginAuthErrors', decodeFieldErrors);
  decodeOptionalNullable(result, 'formErrors', 'AndroidLoginAuthErrors', decodeStringList);
  decodeOptionalNullable(result, 'metadata', 'AndroidLoginAuthErrors', decodeMetadata);
  return result;
}

/**
 * Decode only the source-traced about_you payload model. The enclosing Lyl8
 * response variant and its separate root errors member are handled elsewhere.
 */
function decodeAndroidLoginAuthAboutYouPayload(value) {
  if (value === undefined || value === null) return value;

  const result = requireObject(value, 'AndroidLoginAuthAboutYouPayload');
  decodeOptionalNullable(result, 'errors', 'AndroidLoginAuthAboutYouPayload', decodeAndroidLoginAuthErrors);
  if (result.fullName !== undefined) {
    result.fullName = requireString(result.fullName, 'AndroidLoginAuthAboutYouPayload.fullName');
  }
  return result;
}


const ANDROID_LOGIN_AUTH_EMAIL_VERIFICATION_MODES = Object.freeze([
  'onboarding',
  'post_onboarding_email_collection',
  'password_reset',
  'login_challenge',
  'post_signup',
  'post_registration',
  'passwordless_login',
  'passwordless_signup',
  'unknown'
]);

const ANDROID_LOGIN_AUTH_METHOD_TYPES = Object.freeze([
  'password',
  'passwordless_otp',
  'passkey',
  'unknown'
]);

const androidLoginAuthEmailVerificationModeSet =
  new Set(ANDROID_LOGIN_AUTH_EMAIL_VERIFICATION_MODES);
const androidLoginAuthMethodTypeSet = new Set(ANDROID_LOGIN_AUTH_METHOD_TYPES);

function requireEnum(value, label, allowedValues) {
  if (typeof value !== 'string' || !allowedValues.has(value)) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + ' must be a recognized Android LoginAuth enum value.'
    );
  }
  return value;
}

function decodeAndroidLoginAuthPasskeyRequestOptions(value, label) {
  const result = requireObject(value, label);
  if (result.passkeyRequestOptions === undefined || result.passkeyRequestOptions === null) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + '.passkeyRequestOptions is required and must be a JSON object.'
    );
  }
  result.passkeyRequestOptions = requireObject(
    result.passkeyRequestOptions,
    label + '.passkeyRequestOptions'
  );
  if (result.mfaRequestId === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + '.mfaRequestId is required.'
    );
  }
  result.mfaRequestId = requireString(result.mfaRequestId, label + '.mfaRequestId');
  return result;
}

function decodeAndroidLoginAuthLoginMethod(value, label) {
  const result = requireObject(value, label);
  if (result.type === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.type is required.');
  }

  result.type = requireEnum(result.type, label + '.type', androidLoginAuthMethodTypeSet);
  if (result.type === 'passkey') {
    decodeOptionalNullable(
      result,
      'challenge',
      label,
      decodeAndroidLoginAuthPasskeyRequestOptions
    );
  }
  return result;
}

/**
 * Decode the source-traced email_otp_verification payload. loginMethods
 * is a polymorphic Lmnk0 collection; this validator covers only the four
 * observed Lqnk0 discriminator values and their generated member schemas.
 */
function decodeAndroidLoginAuthLoginMethods(items, label) {
  if (!Array.isArray(items)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an array.');
  }
  return items.map((item, index) =>
    decodeAndroidLoginAuthLoginMethod(item, label + '[' + index + ']')
  );
}

function decodeAndroidLoginAuthVerificationPayload(value, label, modeField) {
  if (value === undefined || value === null) return value;

  const result = requireObject(value, label);
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  decodeOptionalNullable(
    result,
    modeField,
    label,
    (item, fieldLabel) => requireEnum(item, fieldLabel, androidLoginAuthEmailVerificationModeSet)
  );
  decodeOptionalNullable(
    result,
    'loginMethods',
    label,
    decodeAndroidLoginAuthLoginMethods
  );
  return result;
}

function decodeAndroidLoginAuthPasswordPayload(value, label) {
  if (value === undefined || value === null) return value;

  const result = requireObject(value, label);
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  decodeOptionalNullable(
    result,
    'loginMethods',
    label,
    decodeAndroidLoginAuthLoginMethods
  );
  return result;
}

function decodeAndroidLoginAuthCreateAccountPasswordPayload(value) {
  return decodeAndroidLoginAuthPasswordPayload(
    value,
    'AndroidLoginAuthCreateAccountPasswordPayload'
  );
}

function decodeAndroidLoginAuthLoginPasswordPayload(value) {
  return decodeAndroidLoginAuthPasswordPayload(
    value,
    'AndroidLoginAuthLoginPasswordPayload'
  );
}

function decodeAndroidLoginAuthEmailOtpPayload(value) {
  return decodeAndroidLoginAuthVerificationPayload(
    value,
    'AndroidLoginAuthEmailOtpPayload',
    'emailVerificationMode'
  );
}

/**
 * Decode the contact_verification payload. Its phoneVerificationMode uses
 * the same generated Lfer0 enum as emailVerificationMode, and the shared
 * LoginAuth consumer casts each loginMethods item to the same Lmnk0 model.
 */
function decodeAndroidLoginAuthContactVerificationPayload(value) {
  return decodeAndroidLoginAuthVerificationPayload(
    value,
    'AndroidLoginAuthContactVerificationPayload',
    'phoneVerificationMode'
  );
}

/**
 * Decode the external_url payload DTO. The generated serializer declares
 * one required, non-null String member named url. It is not a URL parser:
 * the Android model's member type is String, so preserve arbitrary strings.
 */
function decodeAndroidLoginAuthExternalUrlPayload(value) {
  const result = requireObject(value, 'AndroidLoginAuthExternalUrlPayload');
  if (result.url === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthExternalUrlPayload.url is required.'
    );
  }
  result.url = requireString(result.url, 'AndroidLoginAuthExternalUrlPayload.url');
  return result;
}

/**
 * Decode the token_exchange payload DTO. Its generated serializer exposes
 * one required, non-null String property named code.
 */
function decodeAndroidLoginAuthTokenExchangePayload(value) {
  const result = requireObject(value, 'AndroidLoginAuthTokenExchangePayload');
  if (result.code === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthTokenExchangePayload.code is required.'
    );
  }
  result.code = requireString(result.code, 'AndroidLoginAuthTokenExchangePayload.code');
  return result;
}

function requireNullableStringField(object, field, label) {
  if (!Object.prototype.hasOwnProperty.call(object, field)) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.' + field + ' is required.');
  }
  if (object[field] !== null) {
    object[field] = requireString(object[field], label + '.' + field);
  }
}

function decodeAndroidLoginAuthWorkspaceEntry(value, label) {
  const result = requireObject(value, label);
  requireNullableStringField(result, 'id', label);
  requireNullableStringField(result, 'kind', label);

  if (result.name !== undefined) {
    result.name = requireString(result.name, label + '.name');
  }
  if (result.reauthentication !== undefined) {
    result.reauthentication = requireString(result.reauthentication, label + '.reauthentication');
  }
  return result;
}

function decodeAndroidLoginAuthWorkspaces(value, label) {
  if (!Array.isArray(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an array.');
  }
  return value.map((entry, index) =>
    decodeAndroidLoginAuthWorkspaceEntry(entry, label + '[' + index + ']')
  );
}

/**
 * Decode the workspace payload. Its generated list serializer resolves to
 * List<Lxn8>; the item descriptor requires nullable id/kind and permits
 * optional non-null name/reauthentication strings.
 */
function decodeAndroidLoginAuthWorkspacePayload(value) {
  if (value === undefined || value === null) return value;

  const result = requireObject(value, 'AndroidLoginAuthWorkspacePayload');
  decodeOptionalNullable(result, 'errors', 'AndroidLoginAuthWorkspacePayload', decodeAndroidLoginAuthErrors);
  decodeOptionalNullable(
    result,
    'workspaces',
    'AndroidLoginAuthWorkspacePayload',
    decodeAndroidLoginAuthWorkspaces
  );
  return result;
}

/**
 * Decode the login_passkey payload. The generated serializer requires a
 * passkeyChallengeOption object, permits optional nullable errors, and
 * permits an omitted but non-null boolean fallbackAllowed.
 */
function decodeAndroidLoginAuthLoginPasskeyPayload(value) {
  const result = requireObject(value, 'AndroidLoginAuthLoginPasskeyPayload');
  decodeOptionalNullable(result, 'errors', 'AndroidLoginAuthLoginPasskeyPayload', decodeAndroidLoginAuthErrors);

  if (result.passkeyChallengeOption === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthLoginPasskeyPayload.passkeyChallengeOption is required.'
    );
  }
  result.passkeyChallengeOption = decodeAndroidLoginAuthPasskeyRequestOptions(
    result.passkeyChallengeOption,
    'AndroidLoginAuthLoginPasskeyPayload.passkeyChallengeOption'
  );

  if (result.fallbackAllowed !== undefined) {
    result.fallbackAllowed = requireBoolean(
      result.fallbackAllowed,
      'AndroidLoginAuthLoginPasskeyPayload.fallbackAllowed'
    );
  }
  return result;
}


function requireFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be a finite number.');
  }
  return value;
}

function requireSafeInteger(value, label) {
  if (!Number.isSafeInteger(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be a safe integer.');
  }
  return value;
}

function requireInteger32(value, label) {
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be a signed 32-bit integer.');
  }
  return value;
}

function decodeAndroidLoginAuthLookupKeyData(value, label) {
  const result = requireObject(value, label);
  for (const field of ['challengeId', 'challenge', 'purpose', 'signature']) {
    if (result[field] === undefined) {
      throw new AndroidLoginAuthResponseSchemaError(label + '.' + field + ' is required.');
    }
    result[field] = requireString(result[field], label + '.' + field);
  }
  for (const field of ['issuedAt', 'expiresAt']) {
    if (result[field] === undefined) {
      throw new AndroidLoginAuthResponseSchemaError(label + '.' + field + ' is required.');
    }
    result[field] = requireSafeInteger(result[field], label + '.' + field);
  }
  return result;
}

function decodeAndroidLoginAuthDeviceKeyChallenge(value, label) {
  const result = requireObject(value, label);
  for (const field of ['type', 'purpose']) {
    if (result[field] === undefined) {
      throw new AndroidLoginAuthResponseSchemaError(label + '.' + field + ' is required.');
    }
    result[field] = requireString(result[field], label + '.' + field);
  }
  if (result.data === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.data is required.');
  }
  result.data = decodeAndroidLoginAuthLookupKeyData(result.data, label + '.data');
  return result;
}

/**
 * Levk0 has required, non-null errors:Lql8 and optional nullable
 * deviceKeyChallenge:Lqk00. This is distinct from the root response errors.
 */
function decodeAndroidLoginAuthLookupKeyPayload(value) {
  const result = requireObject(value, 'AndroidLoginAuthLookupKeyPayload');
  if (result.errors === undefined || result.errors === null) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthLookupKeyPayload.errors is required and must be an object.'
    );
  }
  result.errors = decodeAndroidLoginAuthErrors(result.errors);
  decodeOptionalNullable(
    result,
    'deviceKeyChallenge',
    'AndroidLoginAuthLookupKeyPayload',
    (item, label) => decodeAndroidLoginAuthDeviceKeyChallenge(item, label)
  );
  return result;
}

function decodeAndroidLoginAuthRecoveryCodeMetadata(value, label) {
  const result = requireObject(value, label);
  if (!Object.prototype.hasOwnProperty.call(result, 'secret')) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.secret is required.');
  }
  if (result.secret !== null) {
    result.secret = requireString(result.secret, label + '.secret');
  }
  return result;
}

function decodeAndroidLoginAuthEmailFactorMetadata(value, label) {
  const result = requireObject(value, label);
  if (result.email === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.email is required.');
  }
  result.email = requireString(result.email, label + '.email');
  return result;
}

function decodeAndroidLoginAuthSmsFactorMetadata(value, label) {
  const result = requireObject(value, label);
  if (result.phoneNumber === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.phoneNumber is required.');
  }
  result.phoneNumber = requireString(result.phoneNumber, label + '.phoneNumber');
  if (result.verifiedChannels !== undefined) {
    result.verifiedChannels = decodeStringList(
      result.verifiedChannels,
      label + '.verifiedChannels'
    );
  }
  return result;
}

function decodeAndroidLoginAuthPasskeyChallenge(value, label) {
  const result = requireObject(value, label);
  if (result.passkeyRequestOptions === undefined || result.passkeyRequestOptions === null) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + '.passkeyRequestOptions is required and must be a JSON object.'
    );
  }
  result.passkeyRequestOptions = requireObject(
    result.passkeyRequestOptions,
    label + '.passkeyRequestOptions'
  );
  if (result.mfaRequestId === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.mfaRequestId is required.');
  }
  result.mfaRequestId = requireString(result.mfaRequestId, label + '.mfaRequestId');

  for (const field of ['reason']) {
    if (result[field] !== undefined) {
      result[field] = requireString(result[field], label + '.' + field);
    }
  }
  for (const field of ['challengeIssuedAt', 'challengeExpiresAt']) {
    if (result[field] !== undefined) {
      result[field] = requireSafeInteger(result[field], label + '.' + field);
    }
  }
  if (result.accessiblePasskeyCount !== undefined) {
    result.accessiblePasskeyCount = requireInteger32(
      result.accessiblePasskeyCount,
      label + '.accessiblePasskeyCount'
    );
  }
  return result;
}

function decodeAndroidLoginAuthPasskeyFactorMetadata(value, label) {
  const result = requireObject(value, label);
  if (result.passkeyChallenge === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.passkeyChallenge is required.');
  }
  result.passkeyChallenge = decodeAndroidLoginAuthPasskeyChallenge(
    result.passkeyChallenge,
    label + '.passkeyChallenge'
  );
  return result;
}

const ANDROID_LOGIN_AUTH_MFA_FACTOR_TYPES = Object.freeze([
  'recovery_code',
  'email',
  'totp',
  'sms',
  'passkey'
]);

/**
 * Decode the shared Lbi8 polymorphic MFA factor. The discriminator is
 * factor_type; its generated dispatcher has five explicit branches and a
 * source-defined Lzcs0 fallback for every other discriminator string.
 */
function decodeAndroidLoginAuthMfaFactor(value, label) {
  const result = requireObject(value, label);
  if (result.factor_type === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.factor_type is required.');
  }
  result.factor_type = requireString(result.factor_type, label + '.factor_type');
  if (result.id === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.id is required.');
  }
  result.id = requireString(result.id, label + '.id');

  switch (result.factor_type) {
    case 'recovery_code':
      decodeOptionalNullable(
        result,
        'metadata',
        label,
        decodeAndroidLoginAuthRecoveryCodeMetadata
      );
      if (result.factorType !== undefined) {
        result.factorType = requireString(result.factorType, label + '.factorType');
      }
      break;
    case 'email':
      if (result.metadata === undefined || result.metadata === null) {
        throw new AndroidLoginAuthResponseSchemaError(
          label + '.metadata is required and must be an object.'
        );
      }
      result.metadata = decodeAndroidLoginAuthEmailFactorMetadata(
        result.metadata,
        label + '.metadata'
      );
      if (result.factorType !== undefined) {
        result.factorType = requireString(result.factorType, label + '.factorType');
      }
      break;
    case 'totp':
      if (result.factorType !== undefined) {
        result.factorType = requireString(result.factorType, label + '.factorType');
      }
      break;
    case 'sms':
      decodeOptionalNullable(
        result,
        'metadata',
        label,
        decodeAndroidLoginAuthSmsFactorMetadata
      );
      if (result.factorType !== undefined) {
        result.factorType = requireString(result.factorType, label + '.factorType');
      }
      break;
    case 'passkey':
      if (result.factorType === undefined) {
        throw new AndroidLoginAuthResponseSchemaError(label + '.factorType is required.');
      }
      result.factorType = requireString(result.factorType, label + '.factorType');
      break;
    default:
      decodeOptionalNullable(
        result,
        'metadata',
        label,
        decodeAndroidLoginAuthPasskeyFactorMetadata
      );
      if (result.factorType !== undefined) {
        result.factorType = requireString(result.factorType, label + '.factorType');
      }
      break;
  }
  return result;
}

function decodeAndroidLoginAuthMfaFactors(value, label) {
  if (!Array.isArray(value)) {
    throw new AndroidLoginAuthResponseSchemaError(label + ' must be an array.');
  }
  return value.map((factor, index) =>
    decodeAndroidLoginAuthMfaFactor(factor, label + '[' + index + ']')
  );
}

function decodeAndroidLoginAuthMfaPayload(value, label) {
  const result = requireObject(value, label);
  if (result.factorId === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(label + '.factorId is required.');
  }
  result.factorId = requireString(result.factorId, label + '.factorId');
  decodeOptionalNullable(result, 'factors', label, decodeAndroidLoginAuthMfaFactors);
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  return result;
}

function decodeAndroidLoginAuthMfaChallengePayload(value) {
  return decodeAndroidLoginAuthMfaPayload(value, 'AndroidLoginAuthMfaChallengePayload');
}

function decodeAndroidLoginAuthMfaEnrollPayload(value) {
  return decodeAndroidLoginAuthMfaPayload(value, 'AndroidLoginAuthMfaEnrollPayload');
}

function decodeAndroidLoginAuthPushAuthVerificationPayload(value) {
  const label = 'AndroidLoginAuthPushAuthVerificationPayload';
  const result = requireObject(value, label);
  for (const field of [
    'mfaRequestId',
    'challengeMode',
    'matchNumber',
    'status',
    'pushAuthAttemptId',
    'factorId'
  ]) {
    decodeOptionalNullable(result, field, label, requireString);
  }
  for (const field of ['canUseEmailFallback', 'waitingForDevice']) {
    if (result[field] !== undefined) {
      result[field] = requireBoolean(result[field], label + '.' + field);
    }
  }
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  for (const field of ['waitExpiresAt', 'expiresAt']) {
    decodeOptionalNullable(result, field, label, requireFiniteNumber);
  }
  return result;
}

function decodeAndroidLoginAuthTokenResponse(value, label) {
  const result = requireObject(value, label);
  for (const field of ['accessToken', 'idToken']) {
    if (result[field] === undefined) {
      throw new AndroidLoginAuthResponseSchemaError(label + '.' + field + ' is required.');
    }
    result[field] = requireString(result[field], label + '.' + field);
  }
  for (const field of ['refreshToken', 'tokenType', 'scope']) {
    decodeOptionalNullable(result, field, label, requireString);
  }
  decodeOptionalNullable(result, 'expiresIn', label, requireInteger32);
  decodeOptionalNullable(result, 'earliestRefreshAt', label, requireSafeInteger);
  return result;
}

function decodeAndroidLoginAuthTokenResponsePayload(value) {
  const label = 'AndroidLoginAuthTokenResponsePayload';
  const result = requireObject(value, label);
  if (result.tokenResponse === undefined || result.tokenResponse === null) {
    throw new AndroidLoginAuthResponseSchemaError(
      label + '.tokenResponse is required and must be an object.'
    );
  }
  result.tokenResponse = decodeAndroidLoginAuthTokenResponse(
    result.tokenResponse,
    label + '.tokenResponse'
  );
  return result;
}

const ANDROID_LOGIN_AUTH_ERROR_ACTIONS = Object.freeze([
  'restart',
  'exit',
  'webflow'
]);

const androidLoginAuthErrorActionSet = new Set(ANDROID_LOGIN_AUTH_ERROR_ACTIONS);

function decodeAndroidLoginAuthErrorPayload(value) {
  const label = 'AndroidLoginAuthErrorPayload';
  const result = requireObject(value, label);
  decodeOptionalNullable(result, 'title', label, requireString);
  decodeOptionalNullable(result, 'description', label, requireString);
  decodeOptionalNullable(
    result,
    'action',
    label,
    (item, fieldLabel) => requireEnum(item, fieldLabel, androidLoginAuthErrorActionSet)
  );
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  return result;
}

function decodeAndroidLoginAuthFallbackPayload(value) {
  const label = 'AndroidLoginAuthFallbackPayload';
  const result = requireObject(value, label);
  decodeOptionalNullable(result, 'errors', label, decodeAndroidLoginAuthErrors);
  return result;
}

const ANDROID_LOGIN_AUTH_RESPONSE_TYPES = Object.freeze([
  'lookup_key_authentication',
  'about_you',
  'email_otp_verification',
  'contact_verification',
  'external_url',
  'create_account_password',
  'login_password',
  'workspace',
  'push_auth_verification',
  'mfa_challenge',
  'mfa_enroll',
  'login_passkey',
  'token_exchange',
  'token_response',
  'error'
]);

const androidLoginAuthResponseTypeSet = new Set(ANDROID_LOGIN_AUTH_RESPONSE_TYPES);

const ANDROID_LOGIN_AUTH_FALLBACK_TYPES = Object.freeze([
  'login_or_signup_start',
  'login_start',
  'create_account_start',
  'identity_verification',
  'reset_password_start',
  'reset_password_new_password',
  'reset_password_success',
  'social_token_exchange',
  'start_web_flow',
  'end',
  'legacy_finish_onboarding',
  'add_email',
  'apple_intelligence_start',
  'create_account_later',
  'create_account_later_queued',
  'email_otp_send',
  'phone_otp_send',
  'sign_in_with_chatgpt_consent',
  'sign_in_with_chatgpt_org',
  'sso',
  'unknown'
]);

const androidLoginAuthFallbackTypeSet = new Set(ANDROID_LOGIN_AUTH_FALLBACK_TYPES);



/**
 * Decode the common Lyl8 response envelope and the nested payloads whose
 * generated serializers have been reconstructed. Other known step payloads
 * remain opaque objects until their exact serializers are traced. The final
 * Lmiy fallback is deliberately not guessed: only the 15 explicit wire
 * discriminators observed in Lam8 are accepted here.
 */
function decodeAndroidLoginAuthResponse(value) {
  const result = requireObject(value, 'AndroidLoginAuthResponse');

  if (result.type === undefined) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthResponse.type is required.'
    );
  }
  result.type = requireString(result.type, 'AndroidLoginAuthResponse.type');
  const isFallbackType = androidLoginAuthFallbackTypeSet.has(result.type);
  if (!androidLoginAuthResponseTypeSet.has(result.type) && !isFallbackType) {
    throw new AndroidLoginAuthResponseSchemaError(
      'AndroidLoginAuthResponse.type is not a recognized Android LoginAuth Lvl8 enum value.'
    );
  }
  if (result.payload === undefined || result.payload === null) {
    if (!isFallbackType) {
      throw new AndroidLoginAuthResponseSchemaError(
        'AndroidLoginAuthResponse.payload is required.'
      );
    }
  } else {
    result.payload = requireObject(result.payload, 'AndroidLoginAuthResponse.payload');
  }
  decodeOptionalNullable(result, 'errors', 'AndroidLoginAuthResponse', decodeAndroidLoginAuthErrors);

  const payloadDecoders = {
    about_you: decodeAndroidLoginAuthAboutYouPayload,
    email_otp_verification: decodeAndroidLoginAuthEmailOtpPayload,
    contact_verification: decodeAndroidLoginAuthContactVerificationPayload,
    external_url: decodeAndroidLoginAuthExternalUrlPayload,
    create_account_password: decodeAndroidLoginAuthCreateAccountPasswordPayload,
    login_password: decodeAndroidLoginAuthLoginPasswordPayload,
    workspace: decodeAndroidLoginAuthWorkspacePayload,
    login_passkey: decodeAndroidLoginAuthLoginPasskeyPayload,
    token_exchange: decodeAndroidLoginAuthTokenExchangePayload,
    lookup_key_authentication: decodeAndroidLoginAuthLookupKeyPayload,
    push_auth_verification: decodeAndroidLoginAuthPushAuthVerificationPayload,
    mfa_challenge: decodeAndroidLoginAuthMfaChallengePayload,
    mfa_enroll: decodeAndroidLoginAuthMfaEnrollPayload,
    token_response: decodeAndroidLoginAuthTokenResponsePayload,
    error: decodeAndroidLoginAuthErrorPayload
  };
  const decodePayload = payloadDecoders[result.type] ||
    (isFallbackType && result.payload !== undefined && result.payload !== null
      ? decodeAndroidLoginAuthFallbackPayload
      : undefined);
  if (decodePayload) {
    result.payload = decodePayload(result.payload);
  }
  return result;
}

module.exports = Object.freeze({
  ANDROID_LOGIN_AUTH_FIELDS,
  AndroidLoginAuthResponseSchemaError,
  ANDROID_LOGIN_AUTH_EMAIL_VERIFICATION_MODES,
  ANDROID_LOGIN_AUTH_METHOD_TYPES,
  ANDROID_LOGIN_AUTH_RESPONSE_TYPES,
  ANDROID_LOGIN_AUTH_FALLBACK_TYPES,
  ANDROID_LOGIN_AUTH_MFA_FACTOR_TYPES,
  ANDROID_LOGIN_AUTH_ERROR_ACTIONS,
  decodeAndroidLoginAuthErrors,
  decodeAndroidLoginAuthLookupKeyPayload,
  decodeAndroidLoginAuthMfaFactor,
  decodeAndroidLoginAuthMfaChallengePayload,
  decodeAndroidLoginAuthMfaEnrollPayload,
  decodeAndroidLoginAuthPushAuthVerificationPayload,
  decodeAndroidLoginAuthTokenResponsePayload,
  decodeAndroidLoginAuthErrorPayload,
  decodeAndroidLoginAuthFallbackPayload,
  decodeAndroidLoginAuthResponse,
  decodeAndroidLoginAuthAboutYouPayload,
  decodeAndroidLoginAuthEmailOtpPayload,
  decodeAndroidLoginAuthContactVerificationPayload,
  decodeAndroidLoginAuthCreateAccountPasswordPayload,
  decodeAndroidLoginAuthLoginPasswordPayload,
  decodeAndroidLoginAuthExternalUrlPayload,
  decodeAndroidLoginAuthTokenExchangePayload,
  decodeAndroidLoginAuthLoginPasskeyPayload,
  decodeAndroidLoginAuthWorkspacePayload
});
