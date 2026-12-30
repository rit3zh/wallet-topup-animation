import type { KEYPAD_ROWS } from "@/constants/components/keypad.const";

type TKey = (typeof KEYPAD_ROWS)[number][number];

interface IKeypad {
  onPress: (key: TKey) => void;
}

interface IKeyButton extends IKeypad {
  value: TKey;
}

export { type IKeyButton, type IKeypad, type TKey };
