/**
 * Fix for React Native JSX type compatibility.
 *
 * React Native's type definitions use a mixin pattern:
 *   Constructor<NativeMethods> & typeof ViewComponent
 *
 * TypeScript resolves the catch-all constructor from Constructor<NativeMethods>
 * first, producing instances that lack React.Component properties (props,
 * context, setState, forceUpdate, render, state, refs). This causes TS2607
 * and TS2786 errors for all React Native components used as JSX elements.
 *
 * This file augments NativeMethods with the missing Component properties so
 * both constructor branches produce compatible instance types.
 */

import type { ReactNode } from 'react';

declare module 'react-native/types/public/ReactNativeTypes' {
  interface NativeMethods {
    props: any;
    context: any;
    setState(state: any, callback?: () => void): void;
    forceUpdate(callback?: () => void): void;
    render(): ReactNode;
    state: any;
    refs: Record<string, any>;
  }
}
