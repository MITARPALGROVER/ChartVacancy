const handleProxy = require('./_proxy');

module.exports = async (req, res) => {
  return handleProxy('coachComposition', req, res);
};
