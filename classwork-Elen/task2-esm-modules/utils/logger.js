export let count = 0;
export default function log(message) {
  ++count;
  console.log(`[log #${count}] ${message}`);
}
