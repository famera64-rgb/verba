import {guidedCollection} from "./guided-script.mjs";
import {fifteenthTasks} from "../src/lib/grammar/fifteenth-tasks.ts";
import {teachI01} from "./teach-i01.mjs";
import {teachI02} from "./teach-i02.mjs";
import {teachI03} from "./teach-i03.mjs";
import {teachI04} from "./teach-i04.mjs";
import {teachI05} from "./teach-i05.mjs";
import {teachI06} from "./teach-i06.mjs";
import {teachI07} from "./teach-i07.mjs";
import {teachI08} from "./teach-i08.mjs";
import {teachI09} from "./teach-i09.mjs";
import {teachI10} from "./teach-i10.mjs";
import {teachU08} from "./teach-u08.mjs";

export const {units,script}=guidedCollection(fifteenthTasks,{
  I01:teachI01,
  I02:teachI02,
  I03:teachI03,
  I04:teachI04,
  I05:teachI05,
  I06:teachI06,
  I07:teachI07,
  I08:teachI08,
  I09:teachI09,
  I10:teachI10,
  U08:teachU08
},{
  "I01": {
    "I think that our team will win.": {
      "spoken": "“I think that our team will win.”"
    },
    "The coach says that volunteers will welcome guests.": {
      "spoken": "The coach says THAT volunteers will welcome guests."
    }
  },
  "I03": {
    "That Jo stayed and helped impressed the teacher.": {
      "spoken": "That Jo stayed AND helped impressed the teacher."
    },
    "The result surprised us.": {
      "spoken": "“The result surprised us.”"
    },
    "That our team won surprised us.": {
      "spoken": "THAT our team won surprised us."
    },
    "That the driver stopped saved a life.": {
      "spoken": "“That the driver stopped saved a life.”"
    }
  },
  "I02": {
    "I think that Ben took the photo.": {
      "spoken": "I think THAT Ben took the photo."
    }
  },
  "I04": {
    "That we need more time is clear.": {
      "spoken": "That we need more time is clear"
    },
    "Try this chair. It is comfortable.": {
      "spoken": "“Try this chair. It is comfortable.”"
    },
    "That she needs help is clear.": {
      "spoken": "THAT she needs help is clear."
    }
  },
  "I05": {
    "He made it clear that the fee was optional.": {
      "spoken": "He made it clear that the fee was optional"
    }
  },
  "I06": {
    "Our plan is that Jo will drive.": {
      "spoken": "Our plan is THAT Jo will drive."
    },
    "The question is when we can leave.": {
      "spoken": "“The question is when we can leave.”"
    }
  },
  "I07": {
    "The news that Mia shared surprised us.": {
      "spoken": "“The news that Mia shared surprised us.”"
    },
    "The students supported the idea.": {
      "spoken": "“The students supported the idea.”"
    },
    "The news that shocked us was false.": {
      "spoken": "The news that shocked us was false"
    }
  },
  "I08": {
    "Ben took what I painted.": {
      "spoken": "BEN took what I painted."
    },
    "I wonder what moved.": {
      "spoken": "“I wonder what moved.”"
    }
  },
  "I09": {
    "Who took my bag?": {
      "spoken": "“Who took my bag?”"
    },
    "Where does Mia live?": {
      "spoken": "Where DOES Mia live?"
    },
    "Please tell me who called.": {
      "spoken": "“Please tell me who called.”"
    },
    "Can you tell me how old the bridge is?": {
      "spoken": "“Can you tell me how old the bridge is?”"
    }
  },
  "I10": {
    "We haven't decided whether to leave.": {
      "spoken": "“We haven't decided whether to leave.”"
    }
  },
  "U08": {
    "Please return whatever you borrow.": {
      "spoken": "“Please return whatever you borrow.”"
    }
  }
});
