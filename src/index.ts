// Arte de Programar UI Kit (Flat 2.0) em React. Importe também o CSS uma vez:
//   import '@martins/ui-kit-react/styles.css';
export { cx } from './cx';
export { ICON_PATHS } from './icon-paths';

// Mapa dos componentes: classes, variações, estados e variáveis de cada um (base para customizar e criar temas).
export { COMPONENT_MAP } from './components.map';
export type { ComponentMapEntry, ComponentGroup, MappedComponent } from './components.map';

export { Icon } from './components/Icon';
export type { IconName, IconProps } from './components/Icon';

export { Button } from './components/Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/Button';

export { Input, Select, Textarea } from './components/Field';
export type { InputProps, SelectProps, SelectOption, TextareaProps, FieldStatus } from './components/Field';

export { FieldShell } from './components/Field';
export type { FieldShellProps, FieldCommon } from './components/Field';

export { Calendar } from './components/Calendar';
export type { CalendarProps, CalendarMode } from './components/Calendar';

export { DateTimeInput } from './components/DateTimeInput';
export type { DateTimeInputProps, DateTimeInputChange, FieldSize } from './components/DateTimeInput';
export {
  textToValue, valueToText, validateText, validateValue, maskPattern, maskPlaceholder, resolveLimit, toIsoDate, parseIsoDate,
} from './components/datetime';
export type { DateTimeKind, Meridiem } from './components/datetime';

export { MoneyInput, RateDialog } from './components/MoneyInput';
export type { MoneyInputProps, MoneyChange, RateDialogProps, RateDialogResult, RateDraft } from './components/MoneyInput';
export {
  CURRENCIES, convert, formatAmount, formatRate, normalizeRate, setSavedRate, getSavedRate, clearSavedRates,
} from './components/money';
export type { Currency, SavedRate } from './components/money';

export { NumberInput } from './components/NumberInput';
export type { NumberInputProps } from './components/NumberInput';

export { Checkbox, Radio, RadioGroup, Switch } from './components/Choice';
export type { CheckboxProps, RadioProps, RadioGroupProps, SwitchProps } from './components/Choice';

export { Segmented } from './components/Segmented';
export type { SegmentedProps } from './components/Segmented';

export { Slider } from './components/Slider';
export type { SliderProps } from './components/Slider';

export { Alert, Badge, Chip, Progress, Toast, ToastProvider, useToast } from './components/Feedback';
export type {
  AlertProps, AlertTone, BadgeProps, BadgeTone, ChipProps, ProgressProps, ToastProps, ToastTone, ShowToast,
} from './components/Feedback';

export { Card, Stat, Avatar, AvatarGroup, Bars } from './components/Card';
export type { CardProps, StatProps, StatTone, AvatarProps, AvatarGroupProps, BarsProps } from './components/Card';

export { Tabs, Breadcrumbs, Pagination, pageRange } from './components/Navigation';
export type { TabsProps, BreadcrumbItem, PaginationProps } from './components/Navigation';

export { Table } from './components/Table';
export type { Column, TableProps } from './components/Table';

export { Modal, Tooltip, useDialogFocus, ConfirmProvider, useConfirm } from './components/Overlay';
export type { ModalProps, ModalTone, TooltipProps, ConfirmOptions } from './components/Overlay';

export { DataGrid, toCsv } from './components/DataGrid/DataGrid';
export type { DataGridProps, ExportFormat } from './components/DataGrid/DataGrid';
export type {
  DataGridColumn, DataGridColumnType, DataGridStatus, DataGridTone, DataGridDensity, DataGridAgg, DataGridFilter,
  DataGridSort, DataGridRowAction, DataGridBulkAction, DataGridLegendItem, DataGridColumnState,
  DataGridEditor, DataGridCellEdit,
} from './components/DataGrid/types';
export { Popover, Menu, SidePanel } from './components/Popover';
export type { PopoverProps, MenuProps, MenuItem, SidePanelProps } from './components/Popover';

// Complementos: controles nativos do HTML e catálogo de biblioteca.
export { PasswordInput, SearchInput, ColorInput, FileUpload, TagInput, passwordScore, formatBytes } from './components/Inputs';
export type {
  PasswordInputProps, SearchInputProps, ColorInputProps, FileUploadProps, TagInputProps,
} from './components/Inputs';

export { Combobox } from './components/Combobox';
export type { ComboboxProps, ComboboxSingleProps, ComboboxMultiProps } from './components/Combobox';

export { Fieldset, Accordion, Divider, Kbd, List, ListItem, EmptyState, Timeline, Stepper } from './components/Layout';
export type {
  FieldsetProps, AccordionProps, AccordionItem, DividerProps, ListProps, ListItemProps, EmptyStateProps,
  TimelineItem, TimelineTone, Step, StepperProps,
} from './components/Layout';

export { Spinner, Skeleton, Meter, Rating } from './components/Status';
export type { SpinnerProps, SkeletonProps, MeterProps, RatingProps } from './components/Status';

export { Drawer, Dropdown } from './components/Drawer';
export type { DrawerProps, DropdownProps } from './components/Drawer';

export { Tree } from './components/Tree';
export type { TreeNode, TreeProps } from './components/Tree';

// Layout e estrutura de tela.
export { Stack, Grid, Container } from './components/Stack';
export type { StackProps, GridProps, ContainerProps, LayoutTag, Space } from './components/Stack';

export { AppShell, SideNav, useAppShell } from './components/AppShell';
export type { AppShellProps, SideNavProps, NavItem, NavGroup } from './components/AppShell';
