export function getRandomVenueBadge(venueBadges: string[]): string {
    return venueBadges[Math.floor(Math.random() * venueBadges.length)];
}