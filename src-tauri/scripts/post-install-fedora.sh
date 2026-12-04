#!/bin/sh

if ! command -v udevadm >/dev/null 2>&1; then
  exit 0
fi

udevadm control --reload-rules || exit 0

for device in /sys/class/tty/ttyUSB* /sys/class/tty/ttyACM*; do
  [ -e "$device" ] || continue
  device_name=${device##*/}
  udevadm trigger --action=add --subsystem-match=tty --sysname-match="$device_name" || true
done

udevadm settle --timeout=10 || true
