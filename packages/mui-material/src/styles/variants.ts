import type { Interpolation } from '@mui/system';
import type { ComponentsPropsList, ComponentsOwnerStateList } from './props';

export type ComponentsVariants<Theme = unknown> = {
  [Name in keyof ComponentsPropsList]?: Array<{
    // Variants match against both the props and the owner state.
    props:
      | Partial<ComponentsPropsList[Name] & ComponentsOwnerStateList[Name]>
      | ((
          props: Partial<ComponentsPropsList[Name]> & {
            ownerState: Partial<ComponentsOwnerStateList[Name]>;
          },
        ) => boolean);
    style: Interpolation<{ theme: Theme }>;
  }>;
};
