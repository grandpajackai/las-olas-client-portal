import React from "react";
import { View } from "react-native";
import { C, Card, Label, T } from "./ui";
import { demoOwners, type DemoOwner } from "./team";

function Portrait({ owner }: { owner: DemoOwner }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 260, maxWidth: "100%" }}>
      <View
        accessibilityLabel={`Demo placeholder portrait for the ${owner.role.toLowerCase()}. An empty frame marked photo needed, not a photograph of a person.`}
        style={{
          height: 148,
          borderRadius: 8,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: C.goldDark,
          backgroundColor: "#f3f1e8",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <T style={{ fontFamily: "DMMedium", letterSpacing: 1.4, fontSize: 13 }}>
          {owner.frameLabel}
        </T>
        <T muted style={{ fontSize: 11, letterSpacing: 1.2 }}>
          DEMO PLACEHOLDER
        </T>
      </View>
      <Label style={{ color: C.goldDark, marginTop: 12 }}>{owner.role}</Label>
      <T serif style={{ fontSize: 26, lineHeight: 32, marginTop: 4 }}>
        {owner.name}
      </T>
      <T muted style={{ fontSize: 12, lineHeight: 18, marginTop: 6 }}>
        {owner.note}
      </T>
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
      <T muted style={{ marginTop: 8, marginBottom: 16 }}>
        They own the company. The names below are blanks, and the frames are
        waiting for photographs.
      </T>
      <Card>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 28 }}>
          {demoOwners.map((owner) => (
            <Portrait key={owner.id} owner={owner} />
          ))}
        </View>
      </Card>
    </View>
  );
}
