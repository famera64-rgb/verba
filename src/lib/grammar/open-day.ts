// One connected message. Keep the audio, reading and evidence on the same transcript.
export const openDayMessage=[
  "There are two guides by the door.",
  "The guide in blue gives each visitor a map.",
  "The guide in green keeps the entrance clear."
] as const;

// Make the three syllables audible in the recorded message.
export const openDayReading=openDayMessage.join(" ").replace("visitor","VISITOR");
