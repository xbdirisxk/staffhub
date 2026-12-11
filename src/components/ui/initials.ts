// The letters shown inside an avatar: the first letter of the first name and
// of the last name, such as "HW" for "Hodan Warsame".
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);

  const firstWord = words[0];
  if (!firstWord) {
    return "?";
  }

  const firstLetter = firstWord[0].toUpperCase();
  if (words.length === 1) {
    return firstLetter;
  }

  const lastWord = words[words.length - 1];
  return firstLetter + lastWord[0].toUpperCase();
}
