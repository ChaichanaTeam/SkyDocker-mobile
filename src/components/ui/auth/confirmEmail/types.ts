import type { Href } from "expo-router";

export interface ConfirmEmailScreenProps {
  nextRoute?: Href;
  variant?: "register" | "reset";
}
