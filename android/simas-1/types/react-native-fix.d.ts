/**
 * Patch untuk kompatibilitas React Native 0.81 dengan @types/react v19.
 *
 * React 19 menghapus properti `context` dari kelas Component, tetapi
 * React Native 0.81 masih menggunakan mixin berbasis kelas yang memerlukan
 * properti tersebut. Patch ini mengembalikan properti yang hilang.
 */
import 'react';

declare module 'react' {
    // React 19 menghapus `context` dari Component, namun react-native 0.81
    // masih menggunakannya dalam pattern pembuatan class-nya.
    // Patch ini mengekspor ulang properti tersebut agar type checking berjalan.
    interface Component<P = {}, S = {}, SS = any> {
        context: any;
        setState: any;
        forceUpdate: any;
        render: any;
        props: Readonly<P>;
        state: Readonly<S>;
        refs: { [key: string]: any };
    }
}
