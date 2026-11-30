import type { FC } from "react";
import type { SvgProps } from "react-native-svg";

import DroneIcon from "@assets/icons/Drone.svg";
import EyeOff from "@assets/icons/Eye-off.svg";
import Eye from "@assets/icons/Eye.svg";
import Facebook from "@assets/icons/Facebook.svg";
import Google from "@assets/icons/Google.svg";
import Mail from "@assets/icons/Mail.svg";
import NoEntry from "@assets/icons/NoEntry.svg";
import Phone from "@assets/icons/Phone.svg";
import CheckIn from "@assets/icons/CheckIn.svg";
import UserIcon from "@assets/icons/User.svg";
import Gear from "@assets/icons/Gear.svg";
import Documents from "@assets/icons/Documents.svg";
import Calendar from "@assets/icons/Calendar.svg";
import X from "@assets/icons/X.svg";
import Trash from "@assets/icons/Trash.svg";

type IconName =
  | "DroneIcon"
  | "Eye"
  | "EyeOff"
  | "Facebook"
  | "Google"
  | "Mail"
  | "NoEntry"
  | "Phone"
  | "UserIcon"
  | "X"
  | "CheckIn"
  | "Gear"
  | "Documents"
  | "Calendar"
  | "Trash";

export const icons: Record<IconName, FC<SvgProps>> = {
  Phone,
  Facebook,
  X,
  Google,
  Mail,
  NoEntry,
  Eye,
  EyeOff,
  DroneIcon,
  UserIcon,
  Gear,
  Documents,
  Calendar,
  CheckIn,
  Trash,
};

export { CheckIn, DroneIcon, UserIcon, NoEntry };
