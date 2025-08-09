/**
 * Authentication & Routing Layer Types
 *
 * This layer handles:
 * - User identity verification and authentication
 * - Access control and authorization
 * - Request routing to appropriate handlers
 * - Session management and state persistence
 */
export { AuthMessageType } from '../../core/MessageTypes';
/**
 * Authentication methods supported by the system
 */
export var AuthMethod;
(function (AuthMethod) {
    AuthMethod["PASSWORD"] = "password";
    AuthMethod["BIOMETRIC"] = "biometric";
    AuthMethod["TWO_FACTOR"] = "two_factor";
    AuthMethod["SSO"] = "sso";
    AuthMethod["TOKEN"] = "token";
    AuthMethod["CERTIFICATE"] = "certificate";
})(AuthMethod || (AuthMethod = {}));
