/// <reference lib="es2020.intl" preserve="true" />

// Base UI's number field declarations use Intl.LocalesArgument.
export { default } from './NumberField';

export * from './NumberField.types';

export { default as numberFieldClasses } from './numberFieldClasses';
export * from './numberFieldClasses';

export type {
  NumberFieldRootChangeEventDetails as NumberFieldChangeEventDetails,
  NumberFieldRootChangeEventReason as NumberFieldChangeEventReason,
  NumberFieldRootCommitEventDetails as NumberFieldCommitEventDetails,
  NumberFieldRootCommitEventReason as NumberFieldCommitEventReason,
} from '@base-ui/react/number-field';
