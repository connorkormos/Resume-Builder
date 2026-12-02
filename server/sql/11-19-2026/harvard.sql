-- Harvard | Owner: 13 | Copy this entire file into pgAdmin and execute once.
-- One atomic statement creates one new template; all personal details are fictional.
-- Promotional text from the reference is excluded.
-- Additional is a visual group of canonical Skills and Professional Development sections.
-- No custom sections or fields. Activities uses Leadership and Activities.
-- Minor adaptation: supported section-boundary rules sit above headings rather than beneath them.
-- Exact toolbar Times New Roman value; installed fonts can affect wrapping.
-- ATS tags describe design intent, not guaranteed compatibility.
-- Validated: PostgreSQL syntax, required columns, canonical labels, and local save/reload/copy.
-- Fits one page in the local editor renderer. Not executed against your database.
WITH
content AS (
    SELECT $resume_data$[
  {
    "type": "header",
    "label": "Header",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "Header",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": false,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 1
      },
      "padding": {
        "bottom": "-0.3rem"
      }
    },
    "styling": {},
    "subsections": [
      {
        "label": "Identity",
        "fields": [
          {
            "label": "Name",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "center",
                "children": [
                  {
                    "text": "JOHN DOE",
                    "bold": true,
                    "fontSizeOffset": 5,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "contact",
    "label": "Contact",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "Contact",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": false,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 3
      },
      "padding": {
        "top": "-0.3rem",
        "bottom": "0rem"
      }
    },
    "styling": {},
    "subsections": [
      {
        "label": "Contact details",
        "fields": [
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "center",
                "children": [
                  {
                    "text": "Lakehaven, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Phone",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "center",
                "children": [
                  {
                    "text": "(617) 555-0146",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0,
                    "link": "tel:+16175550146"
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Email",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "center",
                "children": [
                  {
                    "text": "johndoe@example.com",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0,
                    "link": "mailto:johndoe@example.com"
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "education",
    "label": "Education",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "EDUCATION",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": true,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 2
      },
      "padding": {}
    },
    "styling": {
      "border": {
        "top": {
          "display": true,
          "width": "86%",
          "height": "1px",
          "style": "solid",
          "color": "#222222"
        }
      }
    },
    "subsections": [
      {
        "label": "Lakehaven Institute of Technology",
        "fields": [
          {
            "label": "School",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "LAKEHAVEN INSTITUTE OF TECHNOLOGY",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Lakehaven, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Degree",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Bachelor of Science in Computer Science",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Expected May 2027",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Field of Study",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Computer Science; minor in Applied Mathematics",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "GPA: 3.85/4.00; Faculty Academic Honors, 2024–2026.",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              },
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Relevant coursework: Data Structures, Database Systems, Machine Learning, Software Engineering, and Probability.",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      },
      {
        "label": "Briarwick School of Business",
        "fields": [
          {
            "label": "School",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "BRIARWICK SCHOOL OF BUSINESS",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Briarwick, NY",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Degree",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Visiting Study Program in Business Analytics",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Jan 2026 – May 2026",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "employment",
    "label": "Employment History",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "WORK EXPERIENCE",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": true,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 2
      },
      "padding": {}
    },
    "styling": {
      "border": {
        "top": {
          "display": true,
          "width": "86%",
          "height": "1px",
          "style": "solid",
          "color": "#222222"
        }
      }
    },
    "subsections": [
      {
        "label": "Northgrove Analytics",
        "fields": [
          {
            "label": "Company",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "NORTHGROVE ANALYTICS",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Lakehaven, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Role",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Data Science Intern",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Jun 2026 – Aug 2026",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Built a Python and SQL reporting workflow for subscription metrics, saving six hours of manual preparation each week.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Combined records from 12 sources and added validation checks that reduced duplicate customer entries by 35%.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Partnered with three engineers to test a forecasting pipeline and document data assumptions for future releases.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      },
      {
        "label": "Cedarpath Services",
        "fields": [
          {
            "label": "Company",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "CEDARPATH SERVICES",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Cedarpath, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Role",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Data Analyst Intern",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Jun 2025 – Aug 2025",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Analyzed appointment demand and helped introduce an online scheduling workflow, reducing manual booking corrections by 24%.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Reviewed 18,000 monthly activity records to identify onboarding friction; recommendations informed a revised welcome sequence and clearer in-app guidance.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "projects",
    "label": "Projects",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "UNIVERSITY PROJECTS",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": true,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 2
      },
      "padding": {}
    },
    "styling": {
      "border": {
        "top": {
          "display": true,
          "width": "86%",
          "height": "1px",
          "style": "solid",
          "color": "#222222"
        }
      }
    },
    "subsections": [
      {
        "label": "Community Resource Finder",
        "fields": [
          {
            "label": "Title",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "COMMUNITY RESOURCE FINDER",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Oct 2026",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Developed a searchable resource-matching application with a four-person team using Python, PostgreSQL, and a lightweight web interface.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Evaluated ranking quality against 240 sample queries and presented usability findings at the campus computing showcase.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      },
      {
        "label": "Threaded Task Scheduler",
        "fields": [
          {
            "label": "Title",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "THREADED TASK SCHEDULER",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Mar 2026",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Implemented a concurrent task scheduler in C++ with priority queues, synchronization, and automated stress tests.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Reduced average wait time by 19% on the course benchmark and documented design decisions for peer review.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "leadership",
    "label": "Leadership and Activities",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "ACTIVITIES",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": true,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 2
      },
      "padding": {}
    },
    "styling": {
      "border": {
        "top": {
          "display": true,
          "width": "86%",
          "height": "1px",
          "style": "solid",
          "color": "#222222"
        }
      }
    },
    "subsections": [
      {
        "label": "Lakehaven Computing Society",
        "fields": [
          {
            "label": "Organization",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "LAKEHAVEN COMPUTING SOCIETY",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Lakehaven, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Role",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Events Coordinator",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Sep 2025 – Present",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Organized a practical coding workshop series attended by 160 students across six sessions.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  },
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Coordinated speaker invitations, room bookings, and volunteer schedules for a regional student technology meetup.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      },
      {
        "label": "Lakehaven Outdoor Club",
        "fields": [
          {
            "label": "Organization",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "LAKEHAVEN OUTDOOR CLUB",
                    "bold": true,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Location",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Lakehaven, MA",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Role",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Committee Member",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "Jan 2025 – Present",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Description",
            "value": [
              {
                "type": "unordered-list",
                "children": [
                  {
                    "type": "list-item",
                    "children": [
                      {
                        "text": "Introduced a shared trip registration system that simplified sign-ups and equipment planning for 90 members.",
                        "fontSizeOffset": 0,
                        "lineHeightOffset": 0
                      }
                    ]
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": true,
              "grid": {
                "fillRow": true
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "skills",
    "label": "Skills",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "ADDITIONAL",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": true,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 3
      },
      "padding": {
        "bottom": "-0.3rem"
      }
    },
    "styling": {
      "border": {
        "top": {
          "display": true,
          "width": "86%",
          "height": "1px",
          "style": "solid",
          "color": "#222222"
        }
      }
    },
    "subsections": [
      {
        "label": "Technical skills",
        "fields": [
          {
            "label": "Skill 1",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Python and SQL",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Skill 2",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "JavaScript and HTML/CSS",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Skill 3",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "C++ and Git",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  },
  {
    "type": "development",
    "label": "Professional Development",
    "value": [
      {
        "type": "paragraph",
        "textAlign": "left",
        "children": [
          {
            "text": "Training",
            "bold": true,
            "fontSizeOffset": 0.5,
            "lineHeightOffset": 0
          }
        ]
      }
    ],
    "showHeading": false,
    "layout": {
      "display": "grid",
      "grid": {
        "columns": 3
      },
      "padding": {
        "top": "-0.3rem"
      }
    },
    "styling": {},
    "subsections": [
      {
        "label": "Analytics training",
        "fields": [
          {
            "label": "Title",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Applied Analytics Workshop",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Organization",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "left",
                "children": [
                  {
                    "text": "Lakehaven Computing Centre",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          },
          {
            "label": "Dates",
            "value": [
              {
                "type": "paragraph",
                "textAlign": "right",
                "children": [
                  {
                    "text": "2026",
                    "bold": false,
                    "fontSizeOffset": 0,
                    "lineHeightOffset": 0
                  }
                ]
              }
            ],
            "layout": {
              "startNewRow": false,
              "grid": {
                "fillRow": false
              }
            },
            "styling": {
              "fontSizeOffset": 0,
              "lineHeightOffset": 0
            }
          }
        ],
        "layout": {},
        "styling": {
          "fontSizeOffset": 0,
          "lineHeightOffset": 0
        }
      }
    ]
  }
]$resume_data$::jsonb AS sections
),
new_resume AS (
    INSERT INTO resumes (
        user_id, source_resume_id, title, styling, layout, tags, plain_text,
        is_official_template, view_count, copy_count, created_at, updated_at
    )
    VALUES (
        13, NULL, 'Harvard',
        $styling${
  "display": "flex",
  "fontFamily": "'Times New Roman', serif",
  "fontSize": "10px",
  "lineHeight": 1.2,
  "color": "#111111",
  "backgroundColor": "#FFFFFF"
}$styling$::json,
        $layout${
  "padding": {
    "top": "1.75rem",
    "right": "2.5rem",
    "bottom": "1.75rem",
    "left": "2.5rem"
  },
  "gap": {
    "horizontal": "0rem",
    "vertical": "0rem",
    "section": "0.45rem",
    "subsection": "0.55rem",
    "field": "0rem",
    "header": "0.25rem"
  }
}$layout$::json,
        $tags$[
  "harvard",
  "harvard style",
  "harvard-style",
  "harvard resume",
  "harvard cv",
  "classic",
  "traditional",
  "academic",
  "university",
  "college",
  "student",
  "undergraduate",
  "graduate",
  "new graduate",
  "entry level",
  "early career",
  "internship",
  "intern",
  "data science",
  "data scientist",
  "data analyst",
  "data analytics",
  "analytics",
  "computer science",
  "computer scientist",
  "software engineering",
  "software engineer",
  "software developer",
  "technology",
  "tech",
  "engineering",
  "stem",
  "research",
  "business analytics",
  "python",
  "sql",
  "postgresql",
  "javascript",
  "html",
  "css",
  "c++",
  "git",
  "machine learning",
  "databases",
  "data structures",
  "algorithms",
  "statistics",
  "probability",
  "forecasting",
  "reporting",
  "data validation",
  "data pipeline",
  "data visualization",
  "software projects",
  "university projects",
  "student projects",
  "leadership",
  "student leadership",
  "activities",
  "extracurricular activities",
  "student organizations",
  "campus involvement",
  "technical skills",
  "professional development",
  "training",
  "education first",
  "education-first",
  "gpa",
  "coursework",
  "academic honors",
  "single column",
  "single-column",
  "one column",
  "one-column",
  "single column resume",
  "one page",
  "one-page",
  "single page",
  "full width",
  "centered name",
  "centered header",
  "contact row",
  "right aligned dates",
  "right aligned locations",
  "serif",
  "times new roman",
  "black and white",
  "monochrome",
  "simple",
  "minimal",
  "minimalist",
  "clean",
  "elegant",
  "professional",
  "formal",
  "compact",
  "dense",
  "text based",
  "print friendly",
  "readable",
  "ats",
  "ats friendly",
  "ats-friendly",
  "horizontal rules",
  "section dividers",
  "uppercase headings",
  "bullet points",
  "cv",
  "curriculum vitae",
  "resume"
]$tags$::jsonb,
        $search_text$Harvard Header Header Identity Name JOHN DOE Contact Contact Contact details Location Lakehaven, MA Phone (617) 555-0146 Email johndoe@example.com Education EDUCATION Lakehaven Institute of Technology School LAKEHAVEN INSTITUTE OF TECHNOLOGY Location Lakehaven, MA Degree Bachelor of Science in Computer Science Dates Expected May 2027 Field of Study Computer Science; minor in Applied Mathematics Description GPA: 3.85/4.00; Faculty Academic Honors, 2024–2026. Relevant coursework: Data Structures, Database Systems, Machine Learning, Software Engineering, and Probability. Briarwick School of Business School BRIARWICK SCHOOL OF BUSINESS Location Briarwick, NY Degree Visiting Study Program in Business Analytics Dates Jan 2026 – May 2026 Employment History WORK EXPERIENCE Northgrove Analytics Company NORTHGROVE ANALYTICS Location Lakehaven, MA Role Data Science Intern Dates Jun 2026 – Aug 2026 Description Built a Python and SQL reporting workflow for subscription metrics, saving six hours of manual preparation each week.Combined records from 12 sources and added validation checks that reduced duplicate customer entries by 35%.Partnered with three engineers to test a forecasting pipeline and document data assumptions for future releases. Cedarpath Services Company CEDARPATH SERVICES Location Cedarpath, MA Role Data Analyst Intern Dates Jun 2025 – Aug 2025 Description Analyzed appointment demand and helped introduce an online scheduling workflow, reducing manual booking corrections by 24%.Reviewed 18,000 monthly activity records to identify onboarding friction; recommendations informed a revised welcome sequence and clearer in-app guidance. Projects UNIVERSITY PROJECTS Community Resource Finder Title COMMUNITY RESOURCE FINDER Dates Oct 2026 Description Developed a searchable resource-matching application with a four-person team using Python, PostgreSQL, and a lightweight web interface.Evaluated ranking quality against 240 sample queries and presented usability findings at the campus computing showcase. Threaded Task Scheduler Title THREADED TASK SCHEDULER Dates Mar 2026 Description Implemented a concurrent task scheduler in C++ with priority queues, synchronization, and automated stress tests.Reduced average wait time by 19% on the course benchmark and documented design decisions for peer review. Leadership and Activities ACTIVITIES Lakehaven Computing Society Organization LAKEHAVEN COMPUTING SOCIETY Location Lakehaven, MA Role Events Coordinator Dates Sep 2025 – Present Description Organized a practical coding workshop series attended by 160 students across six sessions.Coordinated speaker invitations, room bookings, and volunteer schedules for a regional student technology meetup. Lakehaven Outdoor Club Organization LAKEHAVEN OUTDOOR CLUB Location Lakehaven, MA Role Committee Member Dates Jan 2025 – Present Description Introduced a shared trip registration system that simplified sign-ups and equipment planning for 90 members. Skills ADDITIONAL Technical skills Skill 1 Python and SQL Skill 2 JavaScript and HTML/CSS Skill 3 C++ and Git Professional Development Training Analytics training Title Applied Analytics Workshop Organization Lakehaven Computing Centre Dates 2026$search_text$,
        TRUE, 0, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    )
    RETURNING id, title, user_id, is_official_template
),
new_container AS (
    INSERT INTO containers (
        resume_id, type, span_full_page, position, styling, layout, created_at, updated_at
    )
    SELECT id, 'column', FALSE, 0, '{}'::json,
        $container_layout${
  "width": {
    "auto": false,
    "value": "100%"
  },
  "padding": {
    "top": "0rem",
    "right": "0rem",
    "bottom": "0rem",
    "left": "0rem"
  }
}$container_layout$::json,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM new_resume
    RETURNING id
),
section_data AS (
    SELECT (s.ordinality - 1)::integer AS position, s.item
    FROM content
    CROSS JOIN LATERAL jsonb_array_elements(content.sections)
        WITH ORDINALITY AS s(item, ordinality)
),
new_sections AS (
    INSERT INTO sections (
        container_id, label, type, value, show_heading, position,
        styling, layout, created_at, updated_at
    )
    SELECT c.id, s.item->>'label', s.item->>'type', (s.item->'value')::json,
        (s.item->>'showHeading')::boolean, s.position,
        (s.item->'styling')::json, (s.item->'layout')::json,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM section_data s CROSS JOIN new_container c
    RETURNING id, position
),
subsection_data AS (
    SELECT s.id AS section_id, (sub.ordinality - 1)::integer AS position, sub.item
    FROM new_sections s
    JOIN section_data d ON d.position = s.position
    CROSS JOIN LATERAL jsonb_array_elements(d.item->'subsections')
        WITH ORDINALITY AS sub(item, ordinality)
),
new_subsections AS (
    INSERT INTO subsections (
        section_id, label, position, styling, layout, created_at, updated_at
    )
    SELECT section_id, item->>'label', position,
        (item->'styling')::json, (item->'layout')::json,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM subsection_data
    RETURNING id, section_id, position
),
new_fields AS (
    INSERT INTO fields (
        subsection_id, label, value, position, styling, layout, created_at, updated_at
    )
    SELECT sub.id, f.item->>'label', (f.item->'value')::json,
        (f.ordinality - 1)::integer, (f.item->'styling')::json, (f.item->'layout')::json,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM new_subsections sub
    JOIN subsection_data d ON d.section_id = sub.section_id AND d.position = sub.position
    CROSS JOIN LATERAL jsonb_array_elements(d.item->'fields')
        WITH ORDINALITY AS f(item, ordinality)
    RETURNING id
)
SELECT id AS resume_id, title, user_id, is_official_template,
       (SELECT count(*) FROM new_container) AS containers_created,
       (SELECT count(*) FROM new_sections) AS sections_created,
       (SELECT count(*) FROM new_subsections) AS subsections_created,
       (SELECT count(*) FROM new_fields) AS fields_created
FROM new_resume;
