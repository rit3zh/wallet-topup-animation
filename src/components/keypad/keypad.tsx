import type { FC } from "react";
import { StyleSheet, View } from "react-native";

import { KEYPAD_ROWS } from "@/constants/components/keypad.const";
import { registerComponent } from "@/utils/register-component.util";

import type { IKeypad } from "./interface";
import { KeyButton } from "./key-button";

const KeypadBase: FC<IKeypad> = ({ onPress }) => (
  <View style={styles.pad}>
    {KEYPAD_ROWS.map((row) => (
      <View key={row[0]} style={styles.row}>
        {row.map((value) => (
          <KeyButton key={value} value={value} onPress={onPress} />
        ))}
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  pad: { flex: 1, maxHeight: 304, justifyContent: "space-between" },
  row: { flex: 1, flexDirection: "row" },
});

const Keypad = registerComponent("Keypad", KeypadBase);

export { Keypad };
