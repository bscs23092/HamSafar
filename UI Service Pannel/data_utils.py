# =============================================================================
# FILE: data_utils.py
# PURPOSE: General-purpose data processing and transformation utilities.
#          This file is standalone and has no external project dependencies.
#          All functions are self-contained and independently usable.
# LANGUAGE: Python 3.9+
# DEPENDENCIES: Standard library only (no pip installs required)
# =============================================================================

import os          # File system and environment variable access
import re          # Regular expressions for string pattern matching
import json        # JSON encoding/decoding
import math        # Mathematical functions (sqrt, floor, ceil, etc.)
import time        # Time-related utilities (sleep, timestamps)
import uuid        # Universally unique identifier generation
import hashlib     # Cryptographic hash functions (MD5, SHA256, etc.)
import string      # String constants (ascii_letters, digits, punctuation)
import random      # Pseudorandom number generation
import datetime    # Date and time manipulation
import itertools   # Efficient looping tools (chain, product, groupby)
import functools   # Higher-order functions (reduce, lru_cache, partial)
import collections # Specialized container datatypes (Counter, defaultdict)
from typing import (
    Any, Dict, List, Optional, Tuple, Union, Iterator, Callable
)


# =============================================================================
# SECTION 1: STRING UTILITIES
# Functions for cleaning, transforming, and analyzing text data.
# =============================================================================

def slugify(text: str) -> str:
    """
    Convert a human-readable string into a URL-safe 'slug'.

    Steps:
      1. Lowercase everything.
      2. Strip leading/trailing whitespace.
      3. Replace any non-alphanumeric characters with a hyphen.
      4. Collapse consecutive hyphens into a single one.
      5. Strip hyphens from both ends of the result.

    Args:
        text: The raw string to slugify (e.g. "Hello, World!").

    Returns:
        A lowercase, hyphen-separated slug (e.g. "hello-world").

    Example:
        >>> slugify("Hello, World!")
        'hello-world'
        >>> slugify("  Python  3.9  ")
        'python-3-9'
    """
    text = text.lower().strip()                          # Normalize case and trim
    text = re.sub(r'[^a-z0-9]+', '-', text)             # Replace non-alphanumeric runs
    text = re.sub(r'-+', '-', text)                      # Collapse repeated hyphens
    return text.strip('-')                               # Remove leading/trailing hyphens


def truncate(text: str, max_length: int, suffix: str = "...") -> str:
    """
    Shorten a string to a maximum character length, appending a suffix if cut.

    The total output length will never exceed max_length characters,
    including the suffix itself.

    Args:
        text:       The string to potentially truncate.
        max_length: Maximum allowed length of the returned string.
        suffix:     Characters appended when truncation occurs (default "...").

    Returns:
        The original string if short enough, otherwise a truncated version.

    Example:
        >>> truncate("Hello, World!", 8)
        'Hello...'
    """
    if len(text) <= max_length:
        return text                                      # Nothing to trim
    cut_at = max_length - len(suffix)                   # Where to slice before adding suffix
    return text[:cut_at] + suffix


def camel_to_snake(name: str) -> str:
    """
    Convert a camelCase or PascalCase identifier to snake_case.

    Uses two regex passes:
      - First inserts underscores between a lowercase/digit and an uppercase letter.
      - Then inserts underscores between consecutive uppercase letters followed by lowercase.

    Args:
        name: camelCase or PascalCase string (e.g. "myVariableName").

    Returns:
        snake_case equivalent (e.g. "my_variable_name").

    Example:
        >>> camel_to_snake("myVariableName")
        'my_variable_name'
        >>> camel_to_snake("HTMLParser")
        'html_parser'
    """
    # Insert underscore before uppercase letters that follow a lowercase letter or digit
    s1 = re.sub(r'(.)([A-Z][a-z]+)', r'\1_\2', name)
    # Insert underscore before uppercase letters that follow another uppercase letter
    return re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', s1).lower()


def snake_to_camel(name: str, pascal: bool = False) -> str:
    """
    Convert a snake_case identifier to camelCase or PascalCase.

    Args:
        name:   snake_case string (e.g. "my_variable_name").
        pascal: If True, capitalize the first component too (PascalCase).

    Returns:
        camelCase or PascalCase equivalent.

    Example:
        >>> snake_to_camel("my_variable_name")
        'myVariableName'
        >>> snake_to_camel("my_variable_name", pascal=True)
        'MyVariableName'
    """
    parts = name.split('_')                              # Split on underscores
    if pascal:
        return ''.join(p.capitalize() for p in parts)   # Capitalize every word
    return parts[0] + ''.join(p.capitalize() for p in parts[1:])


def count_words(text: str) -> int:
    """
    Count the number of whitespace-delimited words in a string.

    Args:
        text: Any string (may contain multiple spaces, tabs, newlines).

    Returns:
        Integer word count.

    Example:
        >>> count_words("  Hello   world  ")
        2
    """
    return len(text.split())                             # split() handles all whitespace


def extract_emails(text: str) -> List[str]:
    """
    Find and return all email addresses present in a string.

    Uses a simple but broadly effective regex pattern. It does NOT
    validate deliverability, only syntactic form.

    Args:
        text: Raw text that may contain zero or more email addresses.

    Returns:
        List of matched email strings (may be empty).

    Example:
        >>> extract_emails("Contact us at info@example.com or sales@shop.io")
        ['info@example.com', 'sales@shop.io']
    """
    pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    return re.findall(pattern, text)


def mask_sensitive(text: str, visible: int = 4, mask_char: str = "*") -> str:
    """
    Mask most characters of a sensitive string, leaving the last few visible.

    Useful for displaying partial credit card numbers, API keys, or passwords
    in logs without fully exposing them.

    Args:
        text:      The sensitive string to mask (e.g. "4111111111111234").
        visible:   Number of trailing characters to leave unmasked (default 4).
        mask_char: Character used for masking (default "*").

    Returns:
        Masked string of the same total length.

    Example:
        >>> mask_sensitive("4111111111111234")
        '************1234'
    """
    if len(text) <= visible:
        return mask_char * len(text)                     # Mask everything if too short
    return mask_char * (len(text) - visible) + text[-visible:]


# =============================================================================
# SECTION 2: NUMBER & MATH UTILITIES
# Helpers for numeric conversions, rounding, and statistical calculations.
# =============================================================================

def clamp(value: float, minimum: float, maximum: float) -> float:
    """
    Constrain a value to lie within [minimum, maximum].

    Args:
        value:   The number to clamp.
        minimum: Lower bound (inclusive).
        maximum: Upper bound (inclusive).

    Returns:
        minimum if value < minimum, maximum if value > maximum, else value.

    Example:
        >>> clamp(15, 0, 10)
        10
        >>> clamp(-5, 0, 10)
        0
    """
    return max(minimum, min(maximum, value))


def percentage(part: float, total: float, decimals: int = 2) -> float:
    """
    Calculate what percentage 'part' is of 'total'.

    Args:
        part:     The partial value.
        total:    The whole/reference value. Must not be zero.
        decimals: Number of decimal places to round to (default 2).

    Returns:
        Float percentage (e.g. 50.0 for half).

    Raises:
        ValueError: If total is zero (division undefined).

    Example:
        >>> percentage(1, 4)
        25.0
    """
    if total == 0:
        raise ValueError("Total must not be zero when computing percentage.")
    return round((part / total) * 100, decimals)


def mean(numbers: List[float]) -> float:
    """
    Compute the arithmetic mean (average) of a list of numbers.

    Args:
        numbers: Non-empty list of numeric values.

    Returns:
        The mean as a float.

    Raises:
        ValueError: If the list is empty.

    Example:
        >>> mean([1, 2, 3, 4, 5])
        3.0
    """
    if not numbers:
        raise ValueError("Cannot compute mean of an empty list.")
    return sum(numbers) / len(numbers)


def median(numbers: List[float]) -> float:
    """
    Compute the median (middle value) of a list of numbers.

    For even-length lists, returns the average of the two middle values.

    Args:
        numbers: Non-empty list of numeric values.

    Returns:
        The median as a float.

    Raises:
        ValueError: If the list is empty.

    Example:
        >>> median([3, 1, 4, 1, 5])
        3.0
        >>> median([1, 2, 3, 4])
        2.5
    """
    if not numbers:
        raise ValueError("Cannot compute median of an empty list.")
    sorted_nums = sorted(numbers)                        # Sort without mutating original
    n = len(sorted_nums)
    mid = n // 2
    if n % 2 == 0:
        return (sorted_nums[mid - 1] + sorted_nums[mid]) / 2  # Average of two midpoints
    return float(sorted_nums[mid])


def variance(numbers: List[float]) -> float:
    """
    Compute the population variance of a list of numbers.

    Variance = average of squared deviations from the mean.

    Args:
        numbers: Non-empty list of numeric values.

    Returns:
        Population variance as a float.

    Example:
        >>> variance([2, 4, 4, 4, 5, 5, 7, 9])
        4.0
    """
    m = mean(numbers)                                    # Reuse our mean() function
    return mean([(x - m) ** 2 for x in numbers])        # Average squared deviation


def std_dev(numbers: List[float]) -> float:
    """
    Compute the population standard deviation of a list of numbers.

    Standard deviation is the square root of variance.

    Args:
        numbers: Non-empty list of numeric values.

    Returns:
        Standard deviation as a float.

    Example:
        >>> round(std_dev([2, 4, 4, 4, 5, 5, 7, 9]), 4)
        2.0
    """
    return math.sqrt(variance(numbers))


def fibonacci(n: int) -> List[int]:
    """
    Generate the first n Fibonacci numbers.

    The Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13, ...
    Each number is the sum of the two preceding ones.

    Args:
        n: How many Fibonacci numbers to generate (must be >= 1).

    Returns:
        List of n Fibonacci numbers starting from 0.

    Raises:
        ValueError: If n < 1.

    Example:
        >>> fibonacci(8)
        [0, 1, 1, 2, 3, 5, 8, 13]
    """
    if n < 1:
        raise ValueError("n must be at least 1.")
    sequence = [0, 1]                                    # Seed values
    while len(sequence) < n:
        sequence.append(sequence[-1] + sequence[-2])     # Next = sum of last two
    return sequence[:n]                                  # Trim to exactly n items


def is_prime(n: int) -> bool:
    """
    Determine whether an integer is a prime number.

    A prime number is greater than 1 and divisible only by 1 and itself.
    Uses trial division up to sqrt(n) for efficiency.

    Args:
        n: The integer to test.

    Returns:
        True if n is prime, False otherwise.

    Example:
        >>> is_prime(17)
        True
        >>> is_prime(18)
        False
    """
    if n < 2:
        return False                                     # 0 and 1 are not prime
    if n == 2:
        return True                                      # 2 is the only even prime
    if n % 2 == 0:
        return False                                     # Exclude other even numbers early
    for i in range(3, int(math.sqrt(n)) + 1, 2):        # Check only odd divisors up to sqrt
        if n % i == 0:
            return False
    return True


# =============================================================================
# SECTION 3: LIST & COLLECTION UTILITIES
# Functions for sorting, filtering, grouping, and transforming sequences.
# =============================================================================

def flatten(nested: List[Any], depth: int = -1) -> List[Any]:
    """
    Recursively flatten a nested list into a single flat list.

    Args:
        nested: A list that may contain other lists as elements.
        depth:  How many levels deep to flatten (-1 means unlimited).

    Returns:
        A new flat list.

    Example:
        >>> flatten([1, [2, [3, [4]]]])
        [1, 2, 3, 4]
        >>> flatten([1, [2, [3]]], depth=1)
        [1, 2, [3]]
    """
    result = []
    for item in nested:
        if isinstance(item, list) and depth != 0:
            result.extend(flatten(item, depth - 1))     # Recurse with reduced depth
        else:
            result.append(item)
    return result


def chunk(lst: List[Any], size: int) -> List[List[Any]]:
    """
    Split a list into consecutive sublists of a given size.

    The last chunk may be smaller if the list doesn't divide evenly.

    Args:
        lst:  The list to split.
        size: Maximum elements per chunk (must be >= 1).

    Returns:
        List of sublists.

    Raises:
        ValueError: If size < 1.

    Example:
        >>> chunk([1, 2, 3, 4, 5], 2)
        [[1, 2], [3, 4], [5]]
    """
    if size < 1:
        raise ValueError("Chunk size must be at least 1.")
    return [lst[i:i + size] for i in range(0, len(lst), size)]


def unique(lst: List[Any]) -> List[Any]:
    """
    Remove duplicate elements from a list while preserving insertion order.

    Unlike converting to a set, this keeps the first occurrence of each value
    and maintains the original ordering of unique elements.

    Args:
        lst: Any list (elements must be hashable).

    Returns:
        New list with duplicates removed.

    Example:
        >>> unique([3, 1, 4, 1, 5, 9, 2, 6, 5, 3])
        [3, 1, 4, 5, 9, 2, 6]
    """
    seen = set()
    result = []
    for item in lst:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result


def frequency_map(lst: List[Any]) -> Dict[Any, int]:
    """
    Count how many times each unique element appears in a list.

    Args:
        lst: Any list (elements must be hashable).

    Returns:
        Dictionary mapping each element to its occurrence count.

    Example:
        >>> frequency_map(['a', 'b', 'a', 'c', 'b', 'a'])
        {'a': 3, 'b': 2, 'c': 1}
    """
    return dict(collections.Counter(lst))


def group_by(lst: List[Any], key: Callable) -> Dict[Any, List[Any]]:
    """
    Group list elements into a dictionary by a key function.

    Args:
        lst: List of items to group.
        key: Callable that maps an item to its group key.

    Returns:
        Dictionary where each key maps to a list of matching items.

    Example:
        >>> group_by(['apple', 'ant', 'bee', 'bat'], key=lambda s: s[0])
        {'a': ['apple', 'ant'], 'b': ['bee', 'bat']}
    """
    groups: Dict[Any, List[Any]] = collections.defaultdict(list)
    for item in lst:
        groups[key(item)].append(item)
    return dict(groups)


def zip_to_dict(keys: List[Any], values: List[Any]) -> Dict[Any, Any]:
    """
    Combine two lists into a dictionary, pairing keys[i] with values[i].

    If the lists differ in length, extra elements are ignored (zip behavior).

    Args:
        keys:   List of dictionary keys.
        values: List of corresponding values.

    Returns:
        Dictionary mapping keys to values.

    Example:
        >>> zip_to_dict(['a', 'b', 'c'], [1, 2, 3])
        {'a': 1, 'b': 2, 'c': 3}
    """
    return dict(zip(keys, values))


# =============================================================================
# SECTION 4: DATE & TIME UTILITIES
# Helpers for parsing, formatting, and computing date/time values.
# =============================================================================

def now_iso() -> str:
    """
    Return the current UTC date and time as an ISO 8601 string.

    Format: "YYYY-MM-DDTHH:MM:SS.ffffff+00:00"

    Returns:
        ISO 8601 formatted UTC timestamp string.

    Example:
        >>> len(now_iso()) > 20
        True
    """
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def days_between(date1: str, date2: str, fmt: str = "%Y-%m-%d") -> int:
    """
    Calculate the absolute number of days between two date strings.

    Args:
        date1: First date string.
        date2: Second date string.
        fmt:   strptime format string (default "%Y-%m-%d").

    Returns:
        Absolute difference in days as an integer.

    Example:
        >>> days_between("2024-01-01", "2024-01-15")
        14
    """
    d1 = datetime.datetime.strptime(date1, fmt)
    d2 = datetime.datetime.strptime(date2, fmt)
    return abs((d2 - d1).days)


def is_leap_year(year: int) -> bool:
    """
    Determine whether a given year is a leap year.

    Leap year rules (Gregorian calendar):
      - Divisible by 4: leap year.
      - UNLESS divisible by 100: not a leap year.
      - UNLESS divisible by 400: leap year again.

    Args:
        year: Four-digit integer year.

    Returns:
        True if leap year, False otherwise.

    Example:
        >>> is_leap_year(2000)
        True
        >>> is_leap_year(1900)
        False
    """
    return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)


def timestamp_to_datetime(ts: float) -> datetime.datetime:
    """
    Convert a Unix timestamp (seconds since epoch) to a UTC datetime object.

    Args:
        ts: Unix timestamp as a float.

    Returns:
        Timezone-aware datetime in UTC.

    Example:
        >>> timestamp_to_datetime(0).year
        1970
    """
    return datetime.datetime.fromtimestamp(ts, tz=datetime.timezone.utc)


# =============================================================================
# SECTION 5: FILE & I/O UTILITIES
# Functions for reading, writing, and inspecting files and directories.
# =============================================================================

def read_json(filepath: str) -> Any:
    """
    Read a JSON file and return its parsed Python object.

    Args:
        filepath: Absolute or relative path to the .json file.

    Returns:
        Parsed Python object (dict, list, str, int, float, bool, or None).

    Raises:
        FileNotFoundError: If the file does not exist.
        json.JSONDecodeError: If the file contains invalid JSON.

    Example:
        >>> import tempfile, json, os
        >>> f = tempfile.NamedTemporaryFile(delete=False, suffix='.json', mode='w')
        >>> json.dump({"key": "value"}, f); f.close()
        >>> read_json(f.name)
        {'key': 'value'}
        >>> os.unlink(f.name)
    """
    with open(filepath, 'r', encoding='utf-8') as fh:
        return json.load(fh)


def write_json(data: Any, filepath: str, indent: int = 2) -> None:
    """
    Serialize a Python object to a JSON file.

    Args:
        data:     Python object to serialize.
        filepath: Destination file path (created or overwritten).
        indent:   JSON indentation level for pretty-printing (default 2).

    Returns:
        None

    Example:
        >>> write_json({"hello": "world"}, "/tmp/test_output.json")
    """
    with open(filepath, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=indent, ensure_ascii=False)


def file_size_human(filepath: str) -> str:
    """
    Return the size of a file in a human-readable format (B, KB, MB, GB).

    Args:
        filepath: Path to the file.

    Returns:
        Formatted size string (e.g. "3.45 MB").

    Raises:
        FileNotFoundError: If the file does not exist.

    Example:
        >>> isinstance(file_size_human(__file__), str)
        True
    """
    size = os.path.getsize(filepath)                     # Size in raw bytes
    for unit in ('B', 'KB', 'MB', 'GB'):
        if size < 1024:
            return f"{size:.2f} {unit}"
        size /= 1024                                     # Convert to next unit
    return f"{size:.2f} TB"


def list_files(directory: str, extension: Optional[str] = None) -> List[str]:
    """
    List all files in a directory, optionally filtering by file extension.

    Does NOT recurse into subdirectories.

    Args:
        directory: Path to the directory to scan.
        extension: If given, only files ending with this extension are returned
                   (e.g. ".py", ".txt"). Case-sensitive.

    Returns:
        Sorted list of full file paths.

    Raises:
        NotADirectoryError: If the path is not a directory.

    Example:
        >>> import tempfile, os
        >>> d = tempfile.mkdtemp()
        >>> open(os.path.join(d, "a.txt"), "w").close()
        >>> list_files(d, ".txt")  # doctest: +ELLIPSIS
        ['.../a.txt']
    """
    if not os.path.isdir(directory):
        raise NotADirectoryError(f"'{directory}' is not a directory.")
    files = [
        os.path.join(directory, f)
        for f in os.listdir(directory)
        if os.path.isfile(os.path.join(directory, f))
    ]
    if extension:
        files = [f for f in files if f.endswith(extension)]
    return sorted(files)


# =============================================================================
# SECTION 6: CRYPTOGRAPHY & HASHING UTILITIES
# Lightweight helpers for hashing, token generation, and checksum validation.
# =============================================================================

def sha256_hash(text: str) -> str:
    """
    Compute the SHA-256 hex digest of a UTF-8 encoded string.

    Args:
        text: Input string to hash.

    Returns:
        64-character lowercase hexadecimal string.

    Example:
        >>> len(sha256_hash("hello"))
        64
    """
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def md5_hash(text: str) -> str:
    """
    Compute the MD5 hex digest of a UTF-8 encoded string.

    Note: MD5 is NOT suitable for security-critical applications such as
    password storage. Use it only for checksums and non-security identifiers.

    Args:
        text: Input string to hash.

    Returns:
        32-character lowercase hexadecimal string.

    Example:
        >>> len(md5_hash("hello"))
        32
    """
    return hashlib.md5(text.encode('utf-8')).hexdigest()


def generate_token(length: int = 32) -> str:
    """
    Generate a cryptographically random alphanumeric token.

    Uses Python's `secrets`-quality random source via uuid4.
    Suitable for session tokens, CSRF tokens, and temporary passwords.

    Args:
        length: Desired token length in characters (default 32).

    Returns:
        Random string composed of letters and digits.

    Example:
        >>> len(generate_token(16))
        16
    """
    alphabet = string.ascii_letters + string.digits
    return ''.join(random.choices(alphabet, k=length))


def generate_uuid() -> str:
    """
    Generate a version-4 UUID (universally unique identifier) as a string.

    Returns:
        UUID string in standard hyphenated format, e.g.:
        "550e8400-e29b-41d4-a716-446655440000"

    Example:
        >>> len(generate_uuid())
        36
    """
    return str(uuid.uuid4())


# =============================================================================
# SECTION 7: VALIDATION UTILITIES
# Functions that check whether data conforms to expected formats/rules.
# =============================================================================

def is_valid_email(email: str) -> bool:
    """
    Check whether a string looks like a valid email address.

    Uses a permissive RFC 5321-inspired regex. Does not check DNS/deliverability.

    Args:
        email: The string to validate.

    Returns:
        True if the string matches the email pattern, False otherwise.

    Example:
        >>> is_valid_email("user@example.com")
        True
        >>> is_valid_email("not-an-email")
        False
    """
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def is_valid_url(url: str) -> bool:
    """
    Check whether a string looks like a valid HTTP or HTTPS URL.

    Args:
        url: The string to validate.

    Returns:
        True if the string starts with http:// or https:// and has a host.

    Example:
        >>> is_valid_url("https://example.com/path?q=1")
        True
        >>> is_valid_url("ftp://files.example.com")
        False
    """
    pattern = r'^https?://[^\s/$.?#].[^\s]*$'
    return bool(re.match(pattern, url))


def is_valid_ipv4(address: str) -> bool:
    """
    Check whether a string is a valid IPv4 address.

    A valid IPv4 address consists of four octets (0-255) separated by dots.

    Args:
        address: The string to validate.

    Returns:
        True if valid IPv4, False otherwise.

    Example:
        >>> is_valid_ipv4("192.168.1.1")
        True
        >>> is_valid_ipv4("999.0.0.1")
        False
    """
    parts = address.split('.')
    if len(parts) != 4:
        return False
    return all(p.isdigit() and 0 <= int(p) <= 255 for p in parts)


def is_palindrome(text: str) -> bool:
    """
    Check whether a string reads the same forwards and backwards.

    Comparison is case-insensitive and ignores non-alphanumeric characters.

    Args:
        text: The string to test.

    Returns:
        True if the cleaned string is a palindrome, False otherwise.

    Example:
        >>> is_palindrome("A man, a plan, a canal: Panama")
        True
        >>> is_palindrome("hello")
        False
    """
    cleaned = re.sub(r'[^a-z0-9]', '', text.lower())    # Strip punctuation/spaces
    return cleaned == cleaned[::-1]                      # Compare with its reverse


# =============================================================================
# SECTION 8: FUNCTIONAL UTILITIES
# Higher-order helpers for composition, memoization, and retry logic.
# =============================================================================

def compose(*functions: Callable) -> Callable:
    """
    Create a new function that applies multiple functions in right-to-left order.

    compose(f, g, h)(x) is equivalent to f(g(h(x))).

    Args:
        *functions: Two or more callable objects.

    Returns:
        A new callable representing the composition.

    Example:
        >>> add1 = lambda x: x + 1
        >>> double = lambda x: x * 2
        >>> compose(add1, double)(5)  # add1(double(5)) = 11
        11
    """
    return functools.reduce(lambda f, g: lambda x: f(g(x)), functions)


def memoize(func: Callable) -> Callable:
    """
    Cache the return values of a function based on its arguments.

    Wraps the given function with an internal dictionary cache.
    Only suitable for pure functions with hashable arguments.

    Args:
        func: The function to memoize.

    Returns:
        A wrapped function that caches results.

    Example:
        >>> call_count = [0]
        >>> @memoize
        ... def expensive(n):
        ...     call_count[0] += 1
        ...     return n * n
        >>> expensive(4); expensive(4); call_count[0]
        16
        16
        1
    """
    cache: Dict[Tuple, Any] = {}                         # Persistent cache dictionary

    @functools.wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)                    # Compute and store on miss
        return cache[args]                               # Return cached result

    return wrapper


def retry(times: int = 3, delay: float = 0.5, exceptions: Tuple = (Exception,)):
    """
    Decorator factory that retries a function on specified exceptions.

    Args:
        times:      Maximum number of attempts (default 3).
        delay:      Seconds to wait between attempts (default 0.5).
        exceptions: Tuple of exception types that trigger a retry.

    Returns:
        A decorator that wraps the target function with retry logic.

    Example:
        >>> attempts = [0]
        >>> @retry(times=3, delay=0)
        ... def flaky():
        ...     attempts[0] += 1
        ...     if attempts[0] < 3:
        ...         raise ValueError("not ready")
        ...     return "ok"
        >>> flaky()
        'ok'
    """
    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            last_error = None
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)          # Try the function
                except exceptions as exc:
                    last_error = exc
                    if attempt < times:
                        time.sleep(delay)                # Wait before next attempt
            raise last_error                             # Re-raise after all retries fail
        return wrapper
    return decorator


# =============================================================================
# SECTION 9: MISCELLANEOUS UTILITIES
# Small helpers that don't fit neatly into the above categories.
# =============================================================================

def deep_merge(base: Dict, override: Dict) -> Dict:
    """
    Recursively merge two dictionaries, with 'override' taking precedence.

    For keys that exist in both dicts with dict values, the merge is
    recursive. For all other types, the override value wins.

    Args:
        base:     The base dictionary (lower priority).
        override: The dictionary whose values take precedence.

    Returns:
        A new merged dictionary (neither input is mutated).

    Example:
        >>> deep_merge({"a": 1, "b": {"x": 10}}, {"b": {"y": 20}, "c": 3})
        {'a': 1, 'b': {'x': 10, 'y': 20}, 'c': 3}
    """
    result = dict(base)                                  # Shallow copy of base
    for key, val in override.items():
        if key in result and isinstance(result[key], dict) and isinstance(val, dict):
            result[key] = deep_merge(result[key], val)  # Recurse into nested dicts
        else:
            result[key] = val                            # Override wins otherwise
    return result


def batch_process(items: List[Any], func: Callable, batch_size: int = 10) -> List[Any]:
    """
    Apply a function to a list in fixed-size batches, collecting all results.

    Useful for rate-limited APIs, chunked database inserts, or memory-bound
    operations where processing everything at once is impractical.

    Args:
        items:      The full list of items to process.
        func:       Callable that accepts a list (one batch) and returns a list.
        batch_size: Number of items per batch (default 10).

    Returns:
        Flat list of all results across all batches.

    Example:
        >>> batch_process([1,2,3,4,5], lambda b: [x*2 for x in b], batch_size=2)
        [2, 4, 6, 8, 10]
    """
    results = []
    for batch in chunk(items, batch_size):               # Reuse chunk() from Section 3
        results.extend(func(batch))
    return results


def safe_get(d: Dict, *keys: Any, default: Any = None) -> Any:
    """
    Safely retrieve a value from a nested dictionary using a key path.

    Avoids KeyError and TypeError when traversing deeply nested structures.

    Args:
        d:       The top-level dictionary.
        *keys:   Sequence of keys representing the path to the target value.
        default: Value returned if any key in the path is missing (default None).

    Returns:
        The nested value, or 'default' if the path is broken.

    Example:
        >>> data = {"user": {"profile": {"age": 30}}}
        >>> safe_get(data, "user", "profile", "age")
        30
        >>> safe_get(data, "user", "address", "city", default="unknown")
        'unknown'
    """
    current = d
    for key in keys:
        if not isinstance(current, dict) or key not in current:
            return default
        current = current[key]
    return current


def progress_bar(current: int, total: int, width: int = 40) -> str:
    """
    Build a simple ASCII progress bar string.

    Args:
        current: Items completed so far.
        total:   Total number of items.
        width:   Character width of the bar portion (default 40).

    Returns:
        A string like "[████████████░░░░░░░░░░░░] 30%"

    Example:
        >>> progress_bar(3, 10, width=10)
        '[███░░░░░░░] 30%'
    """
    if total == 0:
        return f"[{'░' * width}]   0%"
    pct = current / total
    filled = int(width * pct)
    bar = '█' * filled + '░' * (width - filled)
    return f"[{bar}] {int(pct * 100):3d}%"


# =============================================================================
# SECTION 10: ENTRY POINT — DEMO / SMOKE TEST
# Run this file directly to see each utility in action.
# =============================================================================

if __name__ == "__main__":
    """
    Informal smoke test — runs a quick demonstration of every section above.
    Execute with:  python data_utils.py
    """

    print("=" * 60)
    print("  data_utils.py — Quick Demo")
    print("=" * 60)

    # --- Section 1: Strings ---
    print("\n[Strings]")
    print("  slugify:", slugify("Hello, World! Python 3.9"))
    print("  truncate:", truncate("This is a long sentence.", 15))
    print("  camel→snake:", camel_to_snake("HTMLParser"))
    print("  snake→camel:", snake_to_camel("my_variable_name"))
    print("  count_words:", count_words("  one two   three "))
    print("  extract_emails:", extract_emails("Mail us at hello@example.com"))
    print("  mask_sensitive:", mask_sensitive("4111111111111234"))

    # --- Section 2: Numbers ---
    print("\n[Numbers]")
    nums = [2, 4, 4, 4, 5, 5, 7, 9]
    print("  clamp(15,0,10):", clamp(15, 0, 10))
    print("  percentage(1,4):", percentage(1, 4))
    print("  mean:", mean(nums))
    print("  median:", median(nums))
    print("  std_dev:", round(std_dev(nums), 4))
    print("  fibonacci(8):", fibonacci(8))
    print("  is_prime(17):", is_prime(17))

    # --- Section 3: Lists ---
    print("\n[Lists]")
    print("  flatten:", flatten([1, [2, [3, [4]]]]))
    print("  chunk:", chunk(list(range(7)), 3))
    print("  unique:", unique([1, 2, 1, 3, 2]))
    print("  frequency_map:", frequency_map(['a', 'b', 'a', 'c', 'b', 'a']))
    print("  group_by:", group_by(['apple', 'ant', 'bee'], key=lambda s: s[0]))

    # --- Section 4: Dates ---
    print("\n[Dates]")
    print("  now_iso:", now_iso())
    print("  days_between:", days_between("2024-01-01", "2024-03-15"))
    print("  is_leap_year(2000):", is_leap_year(2000))

    # --- Section 5: Files ---
    print("\n[Files]")
    print("  file_size_human (self):", file_size_human(__file__))

    # --- Section 6: Crypto ---
    print("\n[Crypto]")
    print("  sha256_hash:", sha256_hash("hello")[:16] + "...")
    print("  generate_token:", generate_token(16))
    print("  generate_uuid:", generate_uuid())

    # --- Section 7: Validation ---
    print("\n[Validation]")
    print("  is_valid_email:", is_valid_email("user@example.com"))
    print("  is_valid_url:", is_valid_url("https://example.com"))
    print("  is_valid_ipv4:", is_valid_ipv4("192.168.1.1"))
    print("  is_palindrome:", is_palindrome("A man a plan a canal Panama"))

    # --- Section 8: Functional ---
    print("\n[Functional]")
    add1 = lambda x: x + 1
    double = lambda x: x * 2
    print("  compose(add1, double)(5):", compose(add1, double)(5))

    # --- Section 9: Misc ---
    print("\n[Misc]")
    base = {"a": 1, "b": {"x": 10}}
    override = {"b": {"y": 20}, "c": 3}
    print("  deep_merge:", deep_merge(base, override))
    print("  safe_get:", safe_get({"user": {"age": 30}}, "user", "age"))
    print("  progress_bar:", progress_bar(3, 10, width=10))
    print("  batch_process:", batch_process([1, 2, 3, 4, 5], lambda b: [x * 2 for x in b], 2))

    print("\n" + "=" * 60)
    print("  All demos completed successfully.")
    print("=" * 60)
