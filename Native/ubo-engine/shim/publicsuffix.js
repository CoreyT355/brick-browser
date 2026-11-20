// uBlock's wrapper picks the browser's PSL API or lazily imports the library;
// Brick always uses the library, fed from the bundled list (BrickUBO.initPSL).
import publicSuffixList from '../../../third_party/ubo/lib/publicsuffixlist/publicsuffixlist.js';
export default publicSuffixList;
