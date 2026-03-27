declare module 'react-native-sqlite-storage' {
  export interface SQLiteDatabase {
    executeSql(sql: string, params?: any[]): Promise<[ResultSet]>;
    close(): Promise<void>;
  }
  export interface ResultSet {
    rows: {
      length: number;
      item(index: number): any;
      raw(): any[];
    };
  }
  export function openDatabase(config: {name: string; location: string}): Promise<SQLiteDatabase>;
  export function enablePromise(enable: boolean): void;
  const SQLiteModule: {
    openDatabase: typeof openDatabase;
    enablePromise: typeof enablePromise;
  };
  export default SQLiteModule;
}
declare module 'react-native-tenjin';
declare module 'react-native-ssl-public-key-pinning';
declare module 'freerasp-react-native';
