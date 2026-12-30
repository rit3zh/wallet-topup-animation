# wallet-topup-animation

A wallet top up screen where a wave of light rises over the page while the payment goes through, inspired by a wallet top up concept from [Pinterest](https://in.pinterest.com/pin/893612751133819021/)

---

https://github.com/user-attachments/assets/eafb85b4-fa55-48d1-befa-621e415bfe1a

## ⚙️ Installation

```bash
git clone https://github.com/rit3zh/wallet-topup-animation
cd wallet-topup-animation
bun install
bunx expo run:ios
```

The app uses [`react-native-webgpu`](https://github.com/wcandillon/react-native-webgpu), so it needs a development build and won't run in Expo Go.

---

## 🚀 Usage

```tsx
import { TopUpScreen } from "@/components/top-up";

<TopUpScreen
  initialAmount="100"
  balance={balance}
  onTopUp={(amount, currency) => pay(amount, currency)}
  onDone={(amount, currency) => updateBalance(amount, currency)}
/>;
```

| Prop            | Type                                  | What it does                                             |
| --------------- | ------------------------------------- | -------------------------------------------------------- |
| `initialAmount` | `string`                              | The amount shown first                                   |
| `balance`       | `number`                              | The wallet balance, which counts up when it changes      |
| `onTopUp`       | `(amount, currency) => Promise<void>` | The light stays until this finishes. Reject it to cancel |
| `onDone`        | `(amount, currency) => void`          | Called after a successful top up                         |

The payment, balance and exchange rates in the demo are samples.

---

## 🧩 Customizing

| What                          | Where                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Timing, blur and status text  | [`top-up.const.ts`](src/constants/components/top-up.const.ts)                                                |
| Light shader and its colours  | [`top-up-shaders.const.ts`](src/constants/components/top-up-shaders.const.ts)                                |
| Currencies and sample rates   | [`currencies.const.ts`](src/constants/currencies.const.ts)                                                   |
| Screen colours                | [`palette.const.ts`](src/constants/palette.const.ts)                                                         |

---

## 🧱 Stack

[Expo SDK 58](https://expo.dev/changelog) · [React Native 0.88](https://reactnative.dev/) · [React Native WebGPU](https://github.com/wcandillon/react-native-webgpu) · [React Native Skia](https://shopify.github.io/react-native-skia/) · [Reanimated](https://docs.swmansion.com/react-native-reanimated/) · [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/)
