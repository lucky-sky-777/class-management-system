import { forwardRef, type ComponentType, type SVGProps } from "react";
import {
  AcademicCapIcon,
  ArrowDownIcon,
  ArrowDownTrayIcon,
  ArrowLeftEndOnRectangleIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ArrowRightStartOnRectangleIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  ArrowUpTrayIcon,
  ArrowUturnLeftIcon,
  ArrowsPointingOutIcon,
  ArrowsUpDownIcon,
  BanknotesIcon,
  Bars3Icon,
  BellIcon,
  BookmarkIcon,
  BookOpenIcon,
  BuildingLibraryIcon,
  CalendarIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
  ChevronUpIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  Cog6ToothIcon,
  CommandLineIcon,
  CpuChipIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  EllipsisVerticalIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
  FolderIcon,
  FolderOpenIcon,
  FunnelIcon,
  GlobeAltIcon,
  HeartIcon,
  HomeIcon,
  InboxIcon,
  InformationCircleIcon,
  KeyIcon,
  LinkIcon,
  ListBulletIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  MapIcon,
  MinusIcon,
  MoonIcon,
  PaperAirplaneIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  PresentationChartBarIcon,
  QrCodeIcon,
  RectangleStackIcon,
  ShareIcon,
  ShieldCheckIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  Squares2X2Icon,
  SunIcon,
  TagIcon,
  TrashIcon,
  TrophyIcon,
  UserCircleIcon,
  UserIcon,
  UserMinusIcon,
  UserPlusIcon,
  UsersIcon,
  ViewColumnsIcon,
  WalletIcon,
  XCircleIcon,
  XMarkIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";
import {
  BookmarkIcon as BookmarkSolidIcon,
  HeartIcon as HeartSolidIcon,
  PlayIcon,
} from "@heroicons/react/24/solid";

/**
 * Shared Heroicons v2 wrapper for consistent stroke weights and accessible defaults.
 * Decorative by default (aria-hidden unless `title` is supplied).
 */
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number;
  strokeWidth?: number;
  title?: string;
}

type HeroIcon = ComponentType<SVGProps<SVGSVGElement> & { title?: string }>;

function wrap(Hero: HeroIcon, name: string, filled = false) {
  const C = forwardRef<SVGSVGElement, IconProps>(function Icon(
    { size = 20, strokeWidth, title, ...rest },
    ref,
  ) {
    const sw = filled ? undefined : (strokeWidth ?? (size <= 16 ? 1.75 : 1.5));
    return (
      <Hero
        ref={ref}
        width={size}
        height={size}
        strokeWidth={sw}
        aria-hidden={title ? undefined : true}
        title={title}
        {...rest}
      />
    );
  });
  C.displayName = name;
  return C;
}

export const Menu = wrap(Bars3Icon, "Menu");
export const X = wrap(XMarkIcon, "X");
export const Check = wrap(CheckIcon, "Check");
export const CheckBadge = wrap(CheckBadgeIcon, "CheckBadge");
export const Minus = wrap(MinusIcon, "Minus");
export const Plus = wrap(PlusIcon, "Plus");
export const ArrowLeft = wrap(ArrowLeftIcon, "ArrowLeft");
export const ArrowRight = wrap(ArrowRightIcon, "ArrowRight");
export const ArrowUp = wrap(ArrowUpIcon, "ArrowUp");
export const ArrowDown = wrap(ArrowDownIcon, "ArrowDown");
export const ArrowUpRight = wrap(ArrowUpRightIcon, "ArrowUpRight");
export const ArrowUturnLeft = wrap(ArrowUturnLeftIcon, "ArrowUturnLeft");
export const ArrowsUpDown = wrap(ArrowsUpDownIcon, "ArrowsUpDown");
export const ArrowsPointingOut = wrap(ArrowsPointingOutIcon, "ArrowsPointingOut");
export const TrendingUp = wrap(ArrowTrendingUpIcon, "TrendingUp");
export const TrendingDown = wrap(ArrowTrendingDownIcon, "TrendingDown");
export const ChevronDown = wrap(ChevronDownIcon, "ChevronDown");
export const ChevronUp = wrap(ChevronUpIcon, "ChevronUp");
export const ChevronLeft = wrap(ChevronLeftIcon, "ChevronLeft");
export const ChevronRight = wrap(ChevronRightIcon, "ChevronRight");
export const ChevronUpDown = wrap(ChevronUpDownIcon, "ChevronUpDown");
export const Lock = wrap(LockClosedIcon, "Lock");
export const Globe = wrap(GlobeAltIcon, "Globe");
export const Play = wrap(PlayIcon, "Play", true);
export const Volume2 = wrap(SpeakerWaveIcon, "Volume2");
export const VolumeX = wrap(SpeakerXMarkIcon, "VolumeX");
export const Search = wrap(MagnifyingGlassIcon, "Search");
export const ZoomIn = wrap(MagnifyingGlassPlusIcon, "ZoomIn");
export const ZoomOut = wrap(MagnifyingGlassMinusIcon, "ZoomOut");
export const Bell = wrap(BellIcon, "Bell");
export const Bookmark = wrap(BookmarkIcon, "Bookmark");
export const BookmarkFilled = wrap(BookmarkSolidIcon, "BookmarkFilled", true);
export const Home = wrap(HomeIcon, "Home");
export const BookOpen = wrap(BookOpenIcon, "BookOpen");
export const AcademicCap = wrap(AcademicCapIcon, "AcademicCap");
export const Inbox = wrap(InboxIcon, "Inbox");
export const Chart = wrap(ChartBarIcon, "Chart");
export const Presentation = wrap(PresentationChartBarIcon, "Presentation");
export const Users = wrap(UsersIcon, "Users");
export const User = wrap(UserIcon, "User");
export const UserCircle = wrap(UserCircleIcon, "UserCircle");
export const UserPlus = wrap(UserPlusIcon, "UserPlus");
export const UserMinus = wrap(UserMinusIcon, "UserMinus");
export const Heart = wrap(HeartIcon, "Heart");
export const HeartFilled = wrap(HeartSolidIcon, "HeartFilled", true);
export const Calendar = wrap(CalendarIcon, "Calendar");
export const Clock = wrap(ClockIcon, "Clock");
export const Document = wrap(DocumentTextIcon, "Document");
export const DocumentDuplicate = wrap(DocumentDuplicateIcon, "DocumentDuplicate");
export const Folder = wrap(FolderIcon, "Folder");
export const FolderOpen = wrap(FolderOpenIcon, "FolderOpen");
export const Clipboard = wrap(ClipboardDocumentIcon, "Clipboard");
export const Link = wrap(LinkIcon, "Link");
export const Settings = wrap(Cog6ToothIcon, "Settings");
export const More = wrap(EllipsisHorizontalIcon, "More");
export const MoreVertical = wrap(EllipsisVerticalIcon, "MoreVertical");
export const Filter = wrap(FunnelIcon, "Filter");
export const Share = wrap(ShareIcon, "Share");
export const Download = wrap(ArrowDownTrayIcon, "Download");
export const Upload = wrap(ArrowUpTrayIcon, "Upload");
export const LogIn = wrap(ArrowLeftEndOnRectangleIcon, "LogIn");
export const LogOut = wrap(ArrowRightStartOnRectangleIcon, "LogOut");
export const Refresh = wrap(ArrowPathIcon, "Refresh");
export const Sun = wrap(SunIcon, "Sun");
export const Moon = wrap(MoonIcon, "Moon");
export const Columns = wrap(ViewColumnsIcon, "Columns");
export const Grid = wrap(Squares2X2Icon, "Grid");
export const List = wrap(ListBulletIcon, "List");
export const Stack = wrap(RectangleStackIcon, "Stack");
export const Info = wrap(InformationCircleIcon, "Info");
export const Warning = wrap(ExclamationTriangleIcon, "Warning");
export const AlertCircle = wrap(ExclamationCircleIcon, "AlertCircle");
export const Success = wrap(CheckCircleIcon, "Success");
export const Error = wrap(XCircleIcon, "Error");
export const Edit = wrap(PencilIcon, "Edit");
export const Trash = wrap(TrashIcon, "Trash");
export const Key = wrap(KeyIcon, "Key");
export const Shield = wrap(ShieldCheckIcon, "Shield");
export const Eye = wrap(EyeIcon, "Eye");
export const EyeOff = wrap(EyeSlashIcon, "EyeOff");
export const QrCode = wrap(QrCodeIcon, "QrCode");
export const Bank = wrap(BuildingLibraryIcon, "Bank");
export const Banknotes = wrap(BanknotesIcon, "Banknotes");
export const Wallet = wrap(WalletIcon, "Wallet");
export const Trophy = wrap(TrophyIcon, "Trophy");
export const Map = wrap(MapIcon, "Map");
export const Assistant = wrap(ChatBubbleLeftRightIcon, "Assistant");
export const Send = wrap(PaperAirplaneIcon, "Send");
export const Bolt = wrap(BoltIcon, "Bolt");
export const Cpu = wrap(CpuChipIcon, "Cpu");
export const Mail = wrap(EnvelopeIcon, "Mail");
export const Phone = wrap(PhoneIcon, "Phone");
export const Tag = wrap(TagIcon, "Tag");
export const Command = wrap(CommandLineIcon, "Command");

export const Icons = {
  Menu,
  X,
  Check,
  CheckBadge,
  Minus,
  Plus,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowUturnLeft,
  ArrowsUpDown,
  ArrowsPointingOut,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronUpDown,
  Lock,
  Globe,
  Play,
  Volume2,
  VolumeX,
  Search,
  ZoomIn,
  ZoomOut,
  Bell,
  Bookmark,
  BookmarkFilled,
  Home,
  BookOpen,
  AcademicCap,
  Inbox,
  Chart,
  Presentation,
  Users,
  User,
  UserCircle,
  UserPlus,
  UserMinus,
  Heart,
  HeartFilled,
  Calendar,
  Clock,
  Document,
  DocumentDuplicate,
  Folder,
  FolderOpen,
  Clipboard,
  Link,
  Settings,
  More,
  MoreVertical,
  Filter,
  Share,
  Download,
  Upload,
  LogIn,
  LogOut,
  Refresh,
  Sun,
  Moon,
  Columns,
  Grid,
  List,
  Stack,
  Info,
  Warning,
  AlertCircle,
  Success,
  Error,
  Edit,
  Trash,
  Key,
  Shield,
  Eye,
  EyeOff,
  QrCode,
  Bank,
  Banknotes,
  Wallet,
  Trophy,
  Map,
  Assistant,
  Send,
  Bolt,
  Cpu,
  Mail,
  Phone,
  Tag,
  Command,
};
