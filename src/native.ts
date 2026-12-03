import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

/**
 * Classic native module, consumed on the new architecture through RN's interop
 * layer — the standard backward-compatible vendor-SDK shape.
 */
const LINKING_ERROR =
  "The package 'veyra-sdk-react-native' doesn't seem to be linked. Make sure:\n" +
  (Platform.OS === 'ios' ? "- You have run 'pod install' in the ios/ directory\n" : '') +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go (a development build is required)\n';

export const VeyraNative = NativeModules.VeyraSdkReactNative
  ? NativeModules.VeyraSdkReactNative
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

export const veyraEmitter = new NativeEventEmitter(
  NativeModules.VeyraSdkReactNative ?? undefined
);

/** Native event channel names (module-internal). */
export const Events = {
  activation: 'VeyraActivationEvent',
  walletTap: 'VeyraWalletTapEvent',
  softposTap: 'VeyraSoftposTapEvent',
  qrExpired: 'VeyraQrExpiredEvent',
  transactionResolved: 'VeyraTransactionResolvedEvent',
  creditConfirmation: 'VeyraCreditConfirmationEvent',
  /** The issuer changed a card's status — suspended, reactivated, expired, deactivated. */
  tokenStatusChanged: 'VeyraTokenStatusChangedEvent',
  /**
   * A **wallet** payment left pending reached a final outcome. Not the same channel as
   * `transactionResolved`, which is the merchant's side of a payment and identifies it by a
   * reference the wallet never sees.
   */
  walletTransactionResolved: 'VeyraWalletTransactionResolvedEvent',
  walletCreditConfirmation: 'VeyraWalletCreditConfirmationEvent',
  /**
   * A payment refused before any proof was built. Its own channel rather than a `walletTap`
   * phase: refusals are per-card and fire on the QR rails too, neither of which is a tap.
   */
  paymentRefusal: 'VeyraPaymentRefusalEvent',
  /** A card ran out of payment keys, or a refresh replenished them. */
  tokenKeyState: 'VeyraTokenKeyStateEvent',
  /** The merchant was deactivated, suspended or activated. */
  merchantStatus: 'VeyraMerchantStatusEvent',
  /**
   * Native asks JS to run a connection callback (an assertion, or a relay forward) and answer
   * through `resolveConnectionRequest` / `rejectConnectionRequest`. Module-internal.
   */
  connectionRequest: 'VeyraConnectionRequest',
} as const;
