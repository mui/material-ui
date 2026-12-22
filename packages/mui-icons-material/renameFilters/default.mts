import path from 'path';

/*
 * Return path to write file to inside outputDir.
 * @param svgPathObj
 * path objects from path.parse
 * @param innerPath
 * Path (relative to options.svgDir) to svg file
 *   e.g. if svgFile was /home/user/icons/path/to/svg/file.svg
 *   options.svgDir is /home/user/icons/
 *   innerPath is path/to/svg
 * @returns output file dest relative to outputDir
 */
function defaultDestRewriter(
  svgPathObj: { base: string },
  innerPath: string,
  options: { fileSuffix?: string },
) {
  let fileName = svgPathObj.base;
  if (options.fileSuffix) {
    fileName.replace(options.fileSuffix, '.svg');
  } else {
    fileName = fileName.replace('.svg', '.js');
  }
  fileName = fileName.replace(
    /(^.)|(_)(.)/g,
    (match, p1: string | undefined, p2: string | undefined, p3: string) => (p1 || p3).toUpperCase(),
  );
  return path.join(innerPath, fileName);
}

export default defaultDestRewriter;
