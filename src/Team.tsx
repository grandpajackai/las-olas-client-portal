import React from "react";
import { View } from "react-native";
import { C, Card, Label, T } from "./ui";
import { demoOwners, OWNER_CAPTION, type DemoOwner } from "./team";

function Frame({ owner }: { owner: DemoOwner }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 200, gap: 10 }}>
      <View
        accessibilityLabel={`Empty portrait frame for the ${owner.role.toLowerCase()}`}
        style={{
          height: 120,
          borderRadius: 8,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: C.line,
          backgroundColor: "#f6f4ee",
        }}
      />
      <Label>{owner.role}</Label>
    </View>
  );
}

export function Owners() {
  return (
    <View testID="owners" style={{ marginTop: 8 }}>
      <Label style={{ color: C.goldDark, marginBottom: 8 }}>The owners</Label>
      <T serif accessibilityRole="header" style={{ fontSize: 32, lineHeight: 36 }}>
        A captain and a mechanic.
      </T>
      <Card style={{ marginTop: 16 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 22 }}>
          {demoOwners.map((owner) => (
            <Frame key={owner.id} owner={owner} />
          ))}
        </View>
        <T muted style={{ marginTop: 14 }}>
          {OWNER_CAPTION}
        </T>
      </Card>
    </View>
  );
}
