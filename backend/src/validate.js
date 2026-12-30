const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function singleLine(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function multiLine(value) {
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '';
}

export function validateContact(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};

  const value = {
    name: singleLine(source.name),
    email: singleLine(source.email).toLowerCase(),
    subject: singleLine(source.subject),
    message: multiLine(source.message),
  };

  const errors = {};

  if (value.name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (value.name.length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  if (!value.email) {
    errors.email = 'Please enter your email address.';
  } else if (value.email.length > 254 || !EMAIL_PATTERN.test(value.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (value.subject.length > 120) {
    errors.subject = 'Subject must be 120 characters or fewer.';
  }

  if (value.message.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  } else if (value.message.length > 5000) {
    errors.message = 'Message must be 5000 characters or fewer.';
  }

  if (!value.subject) {
    value.subject = 'General inquiry';
  }

  return {
    valid: Object.keys(errors).length === 0,
    value,
    errors,
  };
}
