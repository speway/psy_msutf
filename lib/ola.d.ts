declare module "ola" {
  export default function Ola(
    initial: { value: number },
    duration: number
  ): { value: number; set(target: { value: number }): void };
}
