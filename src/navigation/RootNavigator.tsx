import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";
import type { RootTabParamList, CardsStackParamList } from "../types";
import { Colors } from "../constants/colors";

import DashboardScreen from "../screens/DashboardScreen";
import CardListScreen from "../screens/CardListScreen";
import CardDetailScreen from "../screens/CardDetailScreen";
import CardFormScreen from "../screens/CardFormScreen";
import SnkrdunkSearchScreen from "../screens/SnkrdunkSearchScreen";
import SettingsScreen from "../screens/SettingsScreen";

const Tab = createBottomTabNavigator<RootTabParamList>();
const CardsStack = createNativeStackNavigator<CardsStackParamList>();

function CardsStackNavigator() {
  return (
    <CardsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <CardsStack.Screen
        name="CardList"
        component={CardListScreen}
        options={{ title: "カード/ボックス一覧" }}
      />
      <CardsStack.Screen
        name="CardDetail"
        component={CardDetailScreen}
        options={{ title: "詳細" }}
      />
      <CardsStack.Screen
        name="CardForm"
        component={CardFormScreen}
        options={({ route }) => ({
          title: route.params.mode === "add" ? "追加" : "編集",
        })}
      />
      <CardsStack.Screen
        name="SnkrdunkSearch"
        component={SnkrdunkSearchScreen}
        options={{ title: "商品検索" }}
      />
    </CardsStack.Navigator>
  );
}

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Dashboard: "📊",
    Cards: "🃏",
    Settings: "⚙️",
  };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
      {icons[label] ?? "📄"}
    </Text>
  );
}

export default function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: "ダッシュボード",
          tabBarIcon: ({ focused }) => <TabIcon label="Dashboard" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="CardsTab"
        component={CardsStackNavigator}
        options={{
          title: "カード/ボックス",
          headerShown: false,
          tabBarIcon: ({ focused }) => <TabIcon label="Cards" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          title: "設定",
          tabBarIcon: ({ focused }) => <TabIcon label="Settings" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}
