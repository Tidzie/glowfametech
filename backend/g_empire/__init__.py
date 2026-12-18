# G.Empire Django Application Package
import re
import django.utils.cache

# Django 6.1+ / Python 3.14 compatibility patch for djangorestframework 3.15
if not hasattr(django.utils.cache, 'cc_delim_re'):
    django.utils.cache.cc_delim_re = re.compile(r'\s*,\s*')
