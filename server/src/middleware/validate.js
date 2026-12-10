function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || 'form';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return res.status(400).json({
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { validate };
