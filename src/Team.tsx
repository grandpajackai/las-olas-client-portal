import React from "react";
import { View } from "react-native";
import { C, Card, Label, T } from "./ui";
import { demoOwners, type DemoOwner } from "./team";

function Portrait({ owner }: { owner: DemoOwner }) {
  return (
    <View style={{ alignItems: "center", width: 148, maxWidth: "100%" }}>
      <View
        accessibilityLabel={`Demo portrait placeholder for ${owner.role} ${owner.name}`}
        style={{
          width: 112,
          height: 112,
          borderRadius: 56,
          backgroundColor: C.deep,
          borderWidth: 2,
          borderColor: C.gold,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <T
          serif
          style={{ color: C.paper, fontSize: 36, lineHeight: 40 }}
        >
          {owner.initials}
        </T>
        <T
          style={{
            color: C.gold,
            fontSize: 9,
            letterSpacing: 1.6,
            lineHeight: 14,
            marginTop: 2,
          }}
        >
          DEMO
        </T>
      </View>
      <Label style={{ color: C.goldDark, marginTop: 12 }}>{owner.role}</Label>
      <T serif style={{ fontSize: 26, lineHeight: 30, marginTop: 4, textAlign: "center" }}>
        {owner.name}
      </T>
      <T muted style={{ fontSize: 11, lineHeight: 16, marginTop: 6, textAlign: "center" }}>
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
        They own the company and the care. Names and portraits are demo
        placeholders until Las Olas supplies the real ones.
      </T>
      <Card>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-around",
            gap: 22,
          }}
        >
          {demoOwners.map((owner) => (
            <Portrait key={owner.id} owner={owner} />
          ))}
        </View>
      </Card>
    </View>
  );
}
