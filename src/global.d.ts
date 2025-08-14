declare module '*.module.scss' {
    const classes: { [key: string]: string };
    export default classes;
}

interface Window {
  zE?: (type: string, action: string) => void;
}