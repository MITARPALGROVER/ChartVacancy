const handleProxy = require('./_proxy');

module.exports = async (req, res) => {
  return handleProxy('trainComposition', req, res);
};
