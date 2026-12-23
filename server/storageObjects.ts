export const storageObjectPathFromPublicUrl = (
    value: unknown,
    bucket: string,
    projectUrl: string,
) => {
    if (typeof value !== 'string' || !value.trim() || !bucket || !projectUrl) {
        return null;
    }

    try {
        const url = new URL(value);
        const projectOrigin = new URL(projectUrl).origin;
        const publicPathPrefix = `/storage/v1/object/public/${bucket}/`;

        if (url.origin !== projectOrigin || !url.pathname.startsWith(publicPathPrefix)) {
            return null;
        }

        const rawObjectPathStart = value.indexOf(publicPathPrefix);
        if (rawObjectPathStart < 0) {
            return null;
        }

        const rawObjectPath = value
            .slice(rawObjectPathStart + publicPathPrefix.length)
            .split(/[?#]/, 1)[0];
        const objectPath = decodeURIComponent(rawObjectPath);
        const pathParts = objectPath.split('/');

        if (!objectPath || pathParts.some((part) => !part || part === '.' || part === '..')) {
            return null;
        }

        return objectPath;
    } catch {
        return null;
    }
};

export const uniqueStorageObjectPaths = (
    values: unknown[],
    bucket: string,
    projectUrl: string,
) => Array.from(new Set(
    values
        .map((value) => storageObjectPathFromPublicUrl(value, bucket, projectUrl))
        .filter((value): value is string => Boolean(value))
));
